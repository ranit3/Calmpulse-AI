// CalmPulse Client Application Logic
// Direct and simple: vitals input -> nex-agi/nex-n2.5-mini:free -> simple prevention & cure

let currentTempUnit = "F";
let currentVitalsContext = null;
let chatMessages = [];
let isAnalyzing = false;
let isChatting = false;

// DOM Elements
const heartRateInput = document.getElementById("heartRateInput");
const heartRateBadge = document.getElementById("heartRateBadge");
const tempInput = document.getElementById("tempInput");
const tempBadge = document.getElementById("tempBadge");
const tempUnitDisplay = document.getElementById("tempUnitDisplay");
const btnFahrenheit = document.getElementById("btnFahrenheit");
const btnCelsius = document.getElementById("btnCelsius");
const symptomsInput = document.getElementById("symptomsInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const analyzeBtnText = document.getElementById("analyzeBtnText");
const analyzeSpinner = document.getElementById("analyzeSpinner");
const chatStream = document.getElementById("chatStream");
const welcomeCard = document.getElementById("welcomeCard");
const suggestionsBar = document.getElementById("suggestionsBar");
const chatInput = document.getElementById("chatInput");
const chatSendBtn = document.getElementById("chatSendBtn");
const connectionStatusText = document.getElementById("connectionStatusText");

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  fetchServerStatus();
  updateLiveVitals();
  refreshArduinoPorts();
  pollArduinoLatest();
});

// Check server status
async function fetchServerStatus() {
  try {
    const res = await fetch("/api/status");
    if (res.ok) {
      connectionStatusText.textContent = "Ling 3.0 Flash Online";
    } else {
      connectionStatusText.textContent = "Connecting...";
    }
  } catch (err) {
    connectionStatusText.textContent = "Local Server Active";
  }
}

// Stepper adjustment (+ / - buttons)
function stepValue(inputId, delta) {
  const el = document.getElementById(inputId);
  if (!el) return;
  let val = parseFloat(el.value) || 0;
  val = Math.round((val + delta) * 10) / 10;
  el.value = val;
  updateLiveVitals();
}

// Temperature Unit Toggle (°F or °C)
function setTempUnit(unit) {
  if (currentTempUnit === unit) return;
  
  let currentVal = parseFloat(tempInput.value);
  if (unit === "C") {
    // F to C
    currentVal = ((currentVal - 32) * 5) / 9;
    tempInput.removeAttribute("min");
    tempInput.removeAttribute("max");
    tempInput.value = (Math.round(currentVal * 10) / 10).toFixed(1);
    tempUnitDisplay.textContent = "°C";
    btnCelsius.classList.add("active");
    btnFahrenheit.classList.remove("active");
  } else {
    // C to F
    currentVal = (currentVal * 9) / 5 + 32;
    tempInput.removeAttribute("min");
    tempInput.removeAttribute("max");
    tempInput.value = (Math.round(currentVal * 10) / 10).toFixed(1);
    tempUnitDisplay.textContent = "°F";
    btnFahrenheit.classList.add("active");
    btnCelsius.classList.remove("active");
  }
  currentTempUnit = unit;
  updateLiveVitals();
}

// Update heart rate pulse animation and badges
function updateLiveVitals() {
  const hr = parseFloat(heartRateInput.value) || 75;
  const temp = parseFloat(tempInput.value) || (currentTempUnit === "F" ? 98.6 : 37.0);

  // Dynamic heartbeat animation speed
  const pulseDuration = Math.max(0.35, Math.min(1.5, 60 / hr));
  document.documentElement.style.setProperty("--pulse-speed", `${pulseDuration}s`);

  // Simple Heart Rate Badge
  heartRateBadge.className = "vital-badge";
  if (hr < 60) {
    heartRateBadge.textContent = "Low (<60 BPM)";
    heartRateBadge.classList.add("badge-mild");
  } else if (hr > 100) {
    heartRateBadge.textContent = "Elevated (>100 BPM)";
    heartRateBadge.classList.add("badge-moderate");
  } else {
    heartRateBadge.textContent = "Normal (60-100 BPM)";
  }

  // Simple Temp Badge
  const tempF = currentTempUnit === "F" ? temp : (temp * 9) / 5 + 32;
  tempBadge.className = "vital-badge";
  if (tempF >= 100.4) {
    tempBadge.textContent = "Fever (≥100.4°F)";
    tempBadge.classList.add("badge-moderate");
  } else if (tempF >= 99.1) {
    tempBadge.textContent = "Warm / Low-Grade";
    tempBadge.classList.add("badge-mild");
  } else {
    tempBadge.textContent = "Normal (97-99°F)";
  }
}

// Add symptom chip to textarea
function addSymptom(symptomText) {
  let val = symptomsInput.value.trim();
  if (!val) {
    symptomsInput.value = symptomText;
  } else {
    const regex = new RegExp(`\\b${symptomText}\\b`, "i");
    if (!regex.test(val)) {
      symptomsInput.value = `${val}, ${symptomText}`;
    }
  }
  symptomsInput.focus();
}

// Quick Presets
function applyPreset(hr, temp, unit, symptoms) {
  if (currentTempUnit !== unit) {
    setTempUnit(unit);
  }
  heartRateInput.value = hr;
  tempInput.value = temp;
  symptomsInput.value = symptoms;
  updateLiveVitals();
}

// Clean markdown to HTML parser
function formatMarkdown(text) {
  if (!text) return "";
  
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers
  html = html.replace(/^### (.*$)/gim, "<h3>$1</h3>");
  html = html.replace(/^#### (.*$)/gim, "<h4>$1</h4>");
  html = html.replace(/^## (.*$)/gim, "<h2>$1</h2>");
  html = html.replace(/^# (.*$)/gim, "<h1>$1</h1>");

  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, "<blockquote>$1</blockquote>");

  // Bold & Italic
  html = html.replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/gim, "<em>$1</em>");

  // Horizontal Rule
  html = html.replace(/^---$/gim, "<hr>");

  // Lists
  html = html.replace(/^[-*] (.*$)/gim, "<li>$1</li>");
  html = html.replace(/^[0-9]+\. (.*$)/gim, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>)/gim, "<ul>$1</ul>");
  html = html.replace(/<\/ul>\s*<ul>/gim, "");

  // Paragraph breaks
  html = html.replace(/\n\n/g, "<br><br>");
  html = html.replace(/\n/g, "<br>");

  return html;
}

// Submit Vitals for Analysis
async function handleAnalyzeSubmit(event) {
  event.preventDefault();
  if (isAnalyzing) return;

  const hr = parseFloat(heartRateInput.value);
  const temp = parseFloat(tempInput.value);
  const symptoms = symptomsInput.value.trim();

  if (isNaN(hr) || isNaN(temp)) {
    alert("Please enter valid numbers for Heart Rate and Temperature.");
    return;
  }

  isAnalyzing = true;
  analyzeBtn.disabled = true;
  analyzeSpinner.style.display = "block";
  analyzeBtnText.textContent = "AI Processing Prevention & Cure...";

  currentVitalsContext = {
    heart_rate: hr,
    temperature: `${temp}°${currentTempUnit}`,
    symptoms: symptoms || "None reported"
  };

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        heart_rate: hr,
        temperature: temp,
        temp_unit: currentTempUnit,
        symptoms: symptoms
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Analysis failed");
    }

    if (welcomeCard) welcomeCard.style.display = "none";

    chatStream.innerHTML = "";
    renderAdviceCard(data.inputs, data.llm_response);

    chatMessages = [
      { role: "assistant", content: data.llm_response }
    ];

    chatInput.disabled = false;
    chatSendBtn.disabled = false;
    chatInput.placeholder = "Ask any question about cure, remedies, or prevention...";
    chatInput.focus();
    suggestionsBar.style.display = "flex";

  } catch (err) {
    console.error("Analysis Error:", err);
    alert(`Could not process advice: ${err.message}`);
  } finally {
    isAnalyzing = false;
    analyzeBtn.disabled = false;
    analyzeSpinner.style.display = "none";
    analyzeBtnText.textContent = "Process Prevention & Cure Methods";
  }
}

// Render the AI Advice Card
function renderAdviceCard(inputs, llmMarkdown) {
  const card = document.createElement("div");
  card.className = "assessment-card";

  card.innerHTML = `
    <div class="vitals-snapshot-pills">
      <div class="snapshot-pill">💓 Heart Rate: <strong>${inputs.heart_rate} BPM</strong></div>
      <div class="snapshot-pill">🌡️ Temperature: <strong>${inputs.temperature}</strong></div>
      <div class="snapshot-pill">📝 Symptoms: <strong>${inputs.symptoms}</strong></div>
    </div>

    <div class="ai-text-content">
      ${formatMarkdown(llmMarkdown)}
    </div>
  `;

  chatStream.appendChild(card);
  chatStream.scrollTop = chatStream.scrollHeight;
}

// Handle Chat Follow-up
async function handleChatSubmit(event) {
  if (event) event.preventDefault();
  if (isChatting) return;

  const text = chatInput.value.trim();
  if (!text) return;

  chatInput.value = "";
  appendChatBubble("user", text);
  chatMessages.push({ role: "user", content: text });

  const typingIndicator = appendTypingIndicator();

  isChatting = true;
  chatSendBtn.disabled = true;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: chatMessages,
        vitals_context: currentVitalsContext
      })
    });

    const data = await res.json();
    typingIndicator.remove();

    if (data.success) {
      appendChatBubble("bot", data.reply);
      chatMessages.push({ role: "assistant", content: data.reply });
    } else {
      appendChatBubble("bot", data.reply || "I apologize, I encountered an issue processing that.");
    }
  } catch (err) {
    typingIndicator.remove();
    console.error("Chat error:", err);
    appendChatBubble("bot", "⚠️ Network error connecting to CalmPulse server.");
  } finally {
    isChatting = false;
    chatSendBtn.disabled = false;
    chatInput.focus();
  }
}

function appendChatBubble(sender, text) {
  const msgEl = document.createElement("div");
  msgEl.className = `chat-message ${sender}`;

  const avatar = sender === "user" ? "👤" : "🌿";
  const formattedText = formatMarkdown(text);

  msgEl.innerHTML = `
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-bubble ai-text-content">${formattedText}</div>
  `;

  chatStream.appendChild(msgEl);
  chatStream.scrollTop = chatStream.scrollHeight;
}

function appendTypingIndicator() {
  const typingEl = document.createElement("div");
  typingEl.className = "chat-message bot";
  typingEl.innerHTML = `
    <div class="msg-avatar">🌿</div>
    <div class="msg-bubble">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  chatStream.appendChild(typingEl);
  chatStream.scrollTop = chatStream.scrollHeight;
  return typingEl;
}

function askSuggested(questionText) {
  if (chatInput.disabled) return;
  chatInput.value = questionText;
  handleChatSubmit();
}

function resetChat() {
  chatStream.innerHTML = "";
  if (welcomeCard) {
    welcomeCard.style.display = "block";
    chatStream.appendChild(welcomeCard);
  }
  chatInput.value = "";
  chatInput.disabled = true;
  chatSendBtn.disabled = true;
  suggestionsBar.style.display = "none";
  chatMessages = [];
  currentVitalsContext = null;
  heartRateInput.value = 75;
  tempInput.value = currentTempUnit === "F" ? 98.6 : 37.0;
  symptomsInput.value = "";
  updateLiveVitals();
}


// --- Arduino Live Sensors Integration ---
let arduinoPollTimer = null;
let arduinoConnected = false;

async function refreshArduinoPorts() {
  const select = document.getElementById("arduinoPortSelect");
  const badge = document.getElementById("arduinoStatusBadge");
  if (!select) return;
  try {
    const res = await fetch("/api/arduino/ports");
    const data = await res.json();
    if (!data.serial_available) {
      badge.textContent = "Install pyserial";
      badge.className = "vital-badge badge-mild";
      return;
    }
    const previous = select.value;
    select.innerHTML = '<option value="">Select COM Port...</option>';
    (data.ports || []).forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.device;
      opt.textContent = p.description ? `${p.device} — ${p.description}` : p.device;
      select.appendChild(opt);
    });
    if (previous) select.value = previous;
  } catch (err) {
    console.warn("Could not list Arduino ports:", err);
  }
}

async function toggleArduinoConnection() {
  const select = document.getElementById("arduinoPortSelect");
  const btn = document.getElementById("arduinoConnectBtn");
  const badge = document.getElementById("arduinoStatusBadge");

  if (arduinoConnected) {
    await fetch("/api/arduino/disconnect", { method: "POST" });
    arduinoConnected = false;
    if (arduinoPollTimer) clearInterval(arduinoPollTimer);
    arduinoPollTimer = null;
    btn.textContent = "Connect";
    btn.classList.remove("connected");
    badge.textContent = "Disconnected";
    badge.className = "vital-badge badge-mild";
    document.getElementById("arduinoReadouts").style.display = "none";
    return;
  }

  const port = select.value;
  if (!port) {
    badge.textContent = "Pick a port first";
    badge.className = "vital-badge badge-mild";
    return;
  }

  try {
    const res = await fetch("/api/arduino/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ port, baudrate: 9600 }),
    });
    const data = await res.json();
    if (!res.ok) {
      badge.textContent = data.detail || "Connect failed";
      badge.className = "vital-badge badge-alert";
      return;
    }
    arduinoConnected = true;
    btn.textContent = "Disconnect";
    btn.classList.add("connected");
    badge.textContent = `Connected (${port})`;
    badge.className = "vital-badge";
    document.getElementById("arduinoReadouts").style.display = "flex";
    if (!arduinoPollTimer) {
      arduinoPollTimer = setInterval(pollArduinoLatest, 1500);
    }
    pollArduinoLatest();
  } catch (err) {
    badge.textContent = "Connection error";
    badge.className = "vital-badge badge-alert";
  }
}

async function pollArduinoLatest() {
  try {
    const res = await fetch("/api/arduino/latest");
    if (!res.ok) return;
    const data = await res.json();

    const btn = document.getElementById("arduinoConnectBtn");
    const badge = document.getElementById("arduinoStatusBadge");
    const readouts = document.getElementById("arduinoReadouts");
    if (!btn || !badge) return;

    if (data.connected) {
      arduinoConnected = true;
      btn.textContent = "Disconnect";
      btn.classList.add("connected");
      badge.textContent = `Live (${data.port})`;
      badge.className = "vital-badge";
      readouts.style.display = "flex";
      if (!arduinoPollTimer) {
        arduinoPollTimer = setInterval(pollArduinoLatest, 1500);
      }

      const latest = data.latest || {};
      if (latest.temp_c !== undefined) {
        document.getElementById("arduinoAnalogChip").textContent =
          `Analog Temp: ${latest.temp_c}°C / ${latest.temp_f}°F`;

        const autoSync = document.getElementById("arduinoAutoSync");
        if (autoSync && autoSync.checked) {
          tempInput.value = currentTempUnit === "F" ? latest.temp_f : latest.temp_c;
          updateLiveVitals();
        }
      }
      if (latest.dht_temp_c !== undefined && latest.dht_temp_c >= 0) {
        document.getElementById("arduinoDhtChip").textContent =
          `DHT11: ${latest.dht_temp_c}°C · ${latest.humidity}% RH`;
      }
    }
  } catch (err) {
    // Ignore transient polling errors
  }
}
