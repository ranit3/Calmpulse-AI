@echo off
title CalmPulse AI Health Chatbot
color 0B
cls
echo =======================================================
echo          CalmPulse - AI Health & Vitals Chatbot
echo =======================================================
echo.
echo [Step 1/2] Checking and installing required packages...
pip install -r requirements.txt
echo.
echo [Step 2/2] Launching CalmPulse web app in your browser...
start http://127.0.0.1:8000
python main.py
pause
