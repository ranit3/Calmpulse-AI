/*
 * CalmPulse AI - Arduino Sensor Bridge
 * Hardware:
 *   1. DHT11 (3-pin Digital Temperature & Humidity Sensor) -> Pin D2
 *   2. 3-Pin Analog Temperature Sensor (e.g., LM35 / TMP36) -> Pin A0
 *   3. (Optional) Analog Pulse Sensor -> Pin A1
 *
 * Output: JSON line over Serial at 9600 baud every 1.5 seconds:
 *   {"temp_c":36.8,"temp_f":98.2,"dht_temp_c":26.4,"humidity":52.0,"heart_rate":75}
 *
 * Required Library (Arduino IDE Library Manager):
 *   - "DHT sensor library" by Adafruit (and "Adafruit Unified Sensor")
 */

#include <DHT.h>

#define DHTPIN 2
#define DHTTYPE DHT11
#define ANALOG_TEMP_PIN A0
#define PULSE_PIN A1

// Set to true if using TMP36 (has 500mV offset at 0°C); false for LM35 (10mV/°C)
const bool IS_TMP36 = false;

DHT dht(DHTPIN, DHTTYPE);

// Read averaged analog temperature in Celsius to reduce ADC noise
float readAnalogTempC() {
  const int samples = 10;
  long sum = 0;
  for (int i = 0; i < samples; i++) {
    sum += analogRead(ANALOG_TEMP_PIN);
    delay(10);
  }
  float avgReading = sum / (float)samples;
  float voltageMv = (avgReading / 1023.0) * 5000.0;

  if (IS_TMP36) {
    return (voltageMv - 500.0) / 10.0;
  }
  // LM35: 10 mV per °C
  return voltageMv / 10.0;
}

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  float dhtHumidity = dht.readHumidity();
  float dhtTempC = dht.readTemperature();
  float analogTempC = readAnalogTempC();
  float analogTempF = (analogTempC * 9.0 / 5.0) + 32.0;

  // Fallback if DHT11 read fails momentarily
  if (isnan(dhtHumidity)) dhtHumidity = -1.0;
  if (isnan(dhtTempC)) dhtTempC = -1.0;

  // Send JSON payload over Serial
  Serial.print("{\"temp_c\":");
  Serial.print(analogTempC, 1);
  Serial.print(",\"temp_f\":");
  Serial.print(analogTempF, 1);
  Serial.print(",\"dht_temp_c\":");
  Serial.print(dhtTempC, 1);
  Serial.print(",\"humidity\":");
  Serial.print(dhtHumidity, 1);
  Serial.println("}");

  delay(1500);
}
