<div align="center">

# 🌿 CalmPulse AI

**An empathetic, local-first AI health companion powered by FastAPI & OpenRouter.**

Analyze your **Heart Rate**, **Body Temperature**, and **Symptoms** to get clear, practical **Prevention & Cure** guidance—plus a contextual follow-up chat interface.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=flat-square&logo=fastapi&logoColor=white)
![OpenRouter](https://img.shields.io/badge/OpenRouter-LLM%20API-6366F1?style=flat-square)

</div>

---

## ✨ Features

- **🩺 Vitals & Symptom Analysis** — Submit Heart Rate (BPM), Body Temperature (°F or °C), and symptoms for structured guidance:
  1. What your vitals and symptoms mean in plain language
  2. Practical cure & relief methods you can do right away
  3. Simple prevention tips
  4. Clear guidance on when to see a doctor
- **💬 Context-Aware Follow-Up Chat** — Ask follow-up questions in plain English while retaining your vitals context.
- **⚡ One-Click Local Launch** — Includes `run.bat` and `run.ps1` scripts for quick Windows startup.
- **🔒 Safe Secret Management** — API keys are loaded from a local `.env` file (excluded from Git via `.gitignore`).

---

## 🛠️ Tech Stack

- **Backend:** FastAPI, Uvicorn, Pydantic, `python-dotenv`, `requests`
- **Frontend:** Vanilla HTML, CSS, JavaScript (`static/`)
- **AI Provider:** OpenRouter API (default: `inclusionai/ling-3.0-flash-vl:free`)

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/ranit3/Calmpulse-AI.git
cd Calmpulse-AI
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and add your [OpenRouter](https://openrouter.ai/) API key:
```bash
cp .env.example .env
```
Edit `.env`:
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=inclusionai/ling-3.0-flash-vl:free
```

### 4. Run the application
- **Windows (Batch):** Double-click `run.bat`
- **Windows (PowerShell):** `.\run.ps1`
- **Manual:**
  ```bash
  python main.py
  ```

Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Serves the CalmPulse web UI |
| `GET` | `/api/status` | Returns server status and active model |
| `POST` | `/api/analyze` | Analyzes heart rate, temperature, and symptoms |
| `POST` | `/api/chat` | Handles follow-up chat messages with vitals context |

---

## 📁 Project Structure

```text
Calmpulse-AI/
├── main.py              # FastAPI server & OpenRouter integration
├── requirements.txt     # Python dependencies
├── .env.example         # Environment variable template
├── .gitignore           # Excludes .env, __pycache__, etc.
├── run.bat              # Windows batch launcher
├── run.ps1              # PowerShell launcher
└── static/              # Frontend assets (index.html, app.js, style.css)
```

---

## ⚠️ Disclaimer

CalmPulse AI provides **educational health guidance only** and is **not a substitute for professional medical advice, diagnosis, or treatment**. Always consult a licensed healthcare provider or emergency services for serious or urgent medical conditions.
