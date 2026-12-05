import os
import logging
from typing import List, Optional, Dict, Any
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import requests

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("calmpulse")

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "inclusionai/ling-3.0-flash-vl:free")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

app = FastAPI(
    title="CalmPulse Health Chatbot",
    description="Simple, local health assistant powered by inclusionai/ling-3.0-flash-vl:free",
    version="2.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SYSTEM_PROMPT = """You are CalmPulse, an empathetic, helpful, and easy-to-understand health companion.

When a user provides their Heart Rate, Body Temperature, and Symptoms:
1. Explain what their vitals and symptoms mean together in simple, reassuring words.
2. Provide clear, practical CURE & RELIEF methods (immediate home remedies, fluids, rest, temperature control).
3. Provide clear, simple PREVENTION methods (how to avoid recurrence or stop symptoms from worsening).
4. Outline simple red flags for when to see a doctor or seek medical care.
5. Conclude with a brief, friendly disclaimer that this is educational advice and not a doctor's diagnosis.

Keep explanations clear, clean, well-structured with markdown headers and bullet points. Avoid confusing medical jargon."""


class VitalsInput(BaseModel):
    heart_rate: float = Field(..., description="Heart rate in BPM")
    temperature: float = Field(..., description="Body temperature")
    temp_unit: str = Field(default="F", description="'F' or 'C'")
    symptoms: Optional[str] = Field(default="", description="User described symptoms")

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    vitals_context: Optional[Dict[str, Any]] = None


def query_llm(messages: List[Dict[str, str]]) -> str:
    if not OPENROUTER_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OPENROUTER_API_KEY is not configured. Please add it to your .env file."
        )
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "HTTP-Referer": "http://localhost:8000",
        "X-Title": "CalmPulse Health Assistant",
        "Content-Type": "application/json",
    }
    payload = {
        "model": OPENROUTER_MODEL,
        "messages": messages,
        "temperature": 0.3,
        "max_tokens": 1000,
    }

    try:
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            return data["choices"][0]["message"]["content"]
        else:
            logger.error(f"OpenRouter error {response.status_code}: {response.text}")
            raise HTTPException(status_code=502, detail=f"OpenRouter error: {response.text}")
    except requests.exceptions.RequestException as e:
        logger.error(f"Request failed: {e}")
        raise HTTPException(status_code=502, detail=f"Could not connect to OpenRouter: {str(e)}")


@app.get("/api/status")
def get_status():
    return {
        "status": "online",
        "model": OPENROUTER_MODEL
    }


@app.post("/api/analyze")
def analyze_vitals(data: VitalsInput):
    symptoms_text = data.symptoms.strip() if data.symptoms else "No specific symptoms reported (routine check)."

    user_prompt = f"""Please analyze my health vitals and provide simple Prevention and Cure advice:
- Heart Rate: {data.heart_rate} BPM
- Body Temperature: {data.temperature}°{data.temp_unit.upper()}
- Reported Symptoms: {symptoms_text}

Please explain:
1. What this means in simple words
2. Practical Cure & Relief methods I can do right now
3. Simple Prevention methods
4. When to see a doctor"""

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_prompt}
    ]

    llm_output = query_llm(messages)
    return {
        "success": True,
        "llm_response": llm_output,
        "model": OPENROUTER_MODEL,
        "inputs": {
            "heart_rate": data.heart_rate,
            "temperature": f"{data.temperature}°{data.temp_unit.upper()}",
            "symptoms": symptoms_text
        }
    }


@app.post("/api/chat")
def chat_followup(data: ChatRequest):
    context_str = ""
    if data.vitals_context:
        ctx = data.vitals_context
        context_str = f"\n\nCurrent Patient Info: Heart Rate: {ctx.get('heart_rate')} BPM, Temperature: {ctx.get('temperature')}, Symptoms: {ctx.get('symptoms')}."

    messages = [{"role": "system", "content": SYSTEM_PROMPT + context_str}]
    for msg in data.messages:
        messages.append({"role": msg.role, "content": msg.content})

    reply = query_llm(messages)
    return {"success": True, "reply": reply}


# Mount static frontend
static_path = Path(__file__).parent / "static"
static_path.mkdir(exist_ok=True)
app.mount("/static", StaticFiles(directory=str(static_path)), name="static")

@app.get("/")
def read_root():
    index_file = static_path / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {"message": "CalmPulse server is running."}


if __name__ == "__main__":
    import uvicorn
    print("\n==========================================")
    print(" [CalmPulse] Health Chatbot Starting!    ")
    print(f" Model: {OPENROUTER_MODEL}")
    print(" Local URL: http://127.0.0.1:8000")
    print("==========================================\n")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
