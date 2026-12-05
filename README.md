<div align="center">

# 🌿 CalmPulse AI

**An Arduino-integrated, local-first AI health companion powered by FastAPI & OpenRouter.**

Reads live temperature and humidity from an **Arduino (DHT11 + 3-pin Analog Temperature Sensor)** or manual vitals input, and delivers clear **Prevention & Cure** guidance with a contextual follow-up chat.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=flat-square&logo=fastapi&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino-DHT11%20%2B%20Analog%20Temp-00979D?style=flat-square&logo=arduino&logoColor=white)
![OpenRouter](https://img.shields.io/badge/OpenRouter-LLM%20API-6366F1?style=flat-square)

</div>

---

## ✨ Features

- **🔌 Live Arduino Sensor Bridge** — Streams real-time readings over USB Serial (`9600` baud) from a **DHT11** (ambient temp & humidity) and a **3-pin Analog Temperature Sensor** (LM35 / TMP36) directly into the web UI with one-click port selection and auto-sync.
- **🩺 Vitals & Symptom Analysis** — Submit Heart Rate (BPM), Body Temperature (°F or °C), and symptoms for structured guidance:
  1. What your vitals and symptoms mean in plain language
  2. Practical cure & relief methods you can do right away
  3. Simple prevention tips
  4. Clear guidance on when to see a doctor
- **💬 Context-Aware Follow-Up Chat** — Ask follow-up questions in plain English while retaining your vitals context.
- **⚡ One-Click Local Launch** — Includes `run.bat` and `run.ps1` scripts for quick Windows startup.
- **🔒 Safe Secret Management** — API keys are loaded from a local `.env` file (excluded from Git via `.gitignore`).

---

## 🔌 Arduino Hardware Setup

### Wiring Pinout

| Component | Sensor Pin | Arduino Pin | Notes |
| :--- | :--- | :--- | :--- |
| **DHT11 (3-pin)** | `VCC` | `5V` | Power |
| | `GND` | `GND` | Ground |
| | `DATA` / `OUT` | `D2` | Digital pin 2 |
| **Analog Temp Sensor (3-pin, LM35 / TMP36)** | `VCC` | `5V` | Power |
| | `GND` | `GND` | Ground |
| | `OUT` / `SIG` | `A0` | Analog pin `A0` (set `IS_TMP36` in sketch if using TMP36) |

### Flashing the Sketch
1. Open [`arduino/calmpulse_sensors/calmpulse_sensors.ino`](arduino/calmpulse_sensors/calmpulse_sensors.ino) in the **Arduino IDE**.
2. Install **DHT sensor library** (by Adafruit) and **Adafruit Unified Sensor** via **Sketch → Include Library → Manage Libraries**.
3. Select your board and COM port, then click **Upload**.
4. Close the Arduino Serial Monitor so the COM port is free for CalmPulse AI.

---

## 🛠️ Tech Stack

- **Hardware:** Arduino Uno/Nano, DHT11 (3-pin), Analog Temperature Sensor (3-pin LM35/TMP36)
- **Backend:** FastAPI, Uvicorn, Pydantic, `pyserial`, `python-dotenv`, `requests`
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

Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in your browser, select your Arduino COM port in the **Arduino Live Sensors** card, and click **Connect**.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Serves the CalmPulse web UI |
| `GET` | `/api/status` | Returns server status and active model |
| `POST` | `/api/analyze` | Analyzes heart rate, temperature, and symptoms |
| `POST` | `/api/chat` | Handles follow-up chat messages with vitals context |
| `GET` | `/api/arduino/ports` | Lists available USB Serial / COM ports |
| `POST` | `/api/arduino/connect` | Connects to an Arduino serial port (`port`, `baudrate`) |
| `POST` | `/api/arduino/disconnect` | Disconnects the active Arduino serial stream |
| `GET` | `/api/arduino/latest` | Returns latest Arduino DHT11 & analog temp readings |

---

## 📁 Project Structure

```text
Calmpulse-AI/
├── arduino/
│   └── calmpulse_sensors/
│       └── calmpulse_sensors.ino   # Arduino sketch (DHT11 + 3-pin Analog Temp)
├── main.py                         # FastAPI server, Serial bridge & OpenRouter API
├── requirements.txt                # Python dependencies
├── .env.example                    # Environment variable template
├── .gitignore                      # Excludes .env, __pycache__, etc.
├── run.bat                         # Windows batch launcher
├── run.ps1                         # PowerShell launcher
└── static/                         # Frontend assets (index.html, app.js, style.css)
```

---

## ⚠️ Disclaimer

CalmPulse AI provides **educational health guidance only** and is **not a substitute for professional medical advice, diagnosis, or treatment**. Always consult a licensed healthcare provider or emergency services for serious or urgent medical conditions.
