/*
  ========================================================================================
  ESP32 Firebase Realtime Database (RTDB) Controller Sketch
  ========================================================================================
  Aplikasi ini mengontrol 4 channel Relay dan mengirimkan data sensor DHT11/DHT22 ke Firebase.
  Menggunakan Library: "Firebase ESP Client" oleh Mobizt (bisa diinstal via Library Manager)
  
  Sebelum mengunggah kode ini ke ESP32:
  1. Pastikan Anda menginstal library berikut melalui Arduino IDE:
     - Firebase ESP Client (oleh Mobizt)
     - DHT sensor library (oleh Adafruit)
     - Adafruit Unified Sensor (oleh Adafruit)
     
  2. Sesuaikan konfigurasi Wi-Fi dan kredensial Firebase Anda di bawah ini.
  ========================================================================================
*/

#include <Arduino.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <DHT.h>

// Helper untuk format JSON & add-on pembantu Firebase
#include <addons/TokenHelper.h>
#include <addons/RTDBHelper.h>

// 1. KONFIGURASI WI-FI
#define WIFI_SSID "NAMA_WIFI_ANDA"           // Ganti dengan SSID WiFi Anda
#define WIFI_PASSWORD "PASSWORD_WIFI_ANDA"   // Ganti dengan Password WiFi Anda

// 2. KONFIGURASI FIREBASE (Telah diselaraskan dengan aplikasi web Anda!)
#define API_KEY "AIzaSyDuxOOxLd9Y4mnXagZSpxtBUyASGkXPsK4"
#define DATABASE_URL "https://iot-firebase-32d3f-default-rtdb.asia-southeast1.firebasedatabase.app"

// METODE AUTHENTIKASI FIREBASE:
// Opsional: Anda dapat mengaktifkan 'Anonymous Sign-In' di Firebase Console Auth Tab,
// atau membuat akun khusus (e.g. esp32@gmail.com) di tab Firebase Authentication.
#define USER_EMAIL "USER_EMAIL_ANDA"         // Kosongkan jika menggunakan Aturan DB Publik / Anonim
#define USER_PASSWORD "USER_PASSWORD_ANDA"   // Kosongkan jika menggunakan Aturan DB Publik / Anonim

// 3. KONFIGURASI PIN HARDWARE
#define DHT_PIN 4        // Pin data sensor DHT (DHT11 / DHT22) terhubung ke GPIO 4
#define DHT_TYPE DHT22   // Ganti ke DHT11 jika Anda menggunakan model DHT11

#define RELAY_1_PIN 23   // Relay 1 terhubung ke GPIO 23
#define RELAY_2_PIN 22   // Relay 2 terhubung ke GPIO 22
#define RELAY_3_PIN 21   // Relay 3 terhubung ke GPIO 21
#define RELAY_4_PIN 19   // Relay 4 terhubung ke GPIO 19

// Inisialisasi Sensor DHT
DHT dht(DHT_PIN, DHT_TYPE);

// Objek Data Firebase
FirebaseData fbdoStream; // Khusus mendengarkan Aliran data (Stream) secara real-time
FirebaseData fbdoWrite;  // Khusus menulis data sensor secara berkala (Non-blocking)
FirebaseAuth auth;
FirebaseConfig config;

// Variabel Kontrol Waktu (Non-blocking delay)
unsigned long lastSensorUpdate = 0;
const unsigned long sensorInterval = 10000; // Update sensor setiap 10 detik

// Path Database
const String relayPath = "/relay";
const String sensorPath = "/sensor";
const String devicePath = "/device";

// Callback ketika ada perubahan data relay di Firebase (Stream Callback)
void streamCallback(FirebaseStream data) {
  Serial.printf("Stream Path: %s, Event Path: %s, Type: %s, Value: %s\n",
                data.streamPath().c_str(),
                data.dataPath().c_str(),
                data.dataType().c_str(),
                data.value().c_str());

  String eventPath = data.dataPath();
  
  // Jika database kosong atau bernilai root "/", kita periksa key detailnya
  if (eventPath == "/") {
    FirebaseJson *json = data.to<FirebaseJson *>();
    size_t len = json->iteratorBegin();
    String key, value;
    int type = 0;
    
    // Looping semua key yang berubah di root path "/" dari endpoint stream
    for (size_t i = 0; i < len; i++) {
      json->iteratorGet(i, type, key, value);
      if (key == "relay1") {
        digitalWrite(RELAY_1_PIN, value == "true" ? HIGH : LOW);
        Serial.printf("Relay 1 diubah via JSON: %s\n", value.c_str());
      } else if (key == "relay2") {
        digitalWrite(RELAY_2_PIN, value == "true" ? HIGH : LOW);
        Serial.printf("Relay 2 diubah via JSON: %s\n", value.c_str());
      } else if (key == "relay3") {
        digitalWrite(RELAY_3_PIN, value == "true" ? HIGH : LOW);
        Serial.printf("Relay 3 diubah via JSON: %s\n", value.c_str());
      } else if (key == "relay4") {
        digitalWrite(RELAY_4_PIN, value == "true" ? HIGH : LOW);
        Serial.printf("Relay 4 diubah via JSON: %s\n", value.c_str());
      }
    }
    json->iteratorEnd();
    return;
  }

  // Deteksi perubahan relay spesifik individual
  bool statusVal = (data.value() == "true");

  if (eventPath == "/relay1") {
    digitalWrite(RELAY_1_PIN, statusVal ? HIGH : LOW);
    Serial.printf("Relay 1 diubah: %s\n", statusVal ? "ON" : "OFF");
  } else if (eventPath == "/relay2") {
    digitalWrite(RELAY_2_PIN, statusVal ? HIGH : LOW);
    Serial.printf("Relay 2 diubah: %s\n", statusVal ? "ON" : "OFF");
  } else if (eventPath == "/relay3") {
    digitalWrite(RELAY_3_PIN, statusVal ? HIGH : LOW);
    Serial.printf("Relay 3 diubah: %s\n", statusVal ? "ON" : "OFF");
  } else if (eventPath == "/relay4") {
    digitalWrite(RELAY_4_PIN, statusVal ? HIGH : LOW);
    Serial.printf("Relay 4 diubah: %s\n", statusVal ? "ON" : "OFF");
  }
}

// Callback jika stream terputus
void streamTimeoutCallback(bool timeout) {
  if (timeout) {
    Serial.println("Stream timeout, menyambungkan kembali...");
  }
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  // Inisialisasi OUTPUT Relay
  pinMode(RELAY_1_PIN, OUTPUT);
  pinMode(RELAY_2_PIN, OUTPUT);
  pinMode(RELAY_3_PIN, OUTPUT);
  pinMode(RELAY_4_PIN, OUTPUT);

  // Set kondisi awal relay mati (Ganti ke HIGH jika modul relay Anda Active Low)
  digitalWrite(RELAY_1_PIN, LOW);
  digitalWrite(RELAY_2_PIN, LOW);
  digitalWrite(RELAY_3_PIN, LOW);
  digitalWrite(RELAY_4_PIN, LOW);

  // Inisialisasi Sensor DHT
  dht.begin();

  // Koneksi Wi-Fi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Menghubungkan ke Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println("\nWiFi Terhubung!");
  Serial.print("IP Address ESP32: ");
  Serial.println(WiFi.localIP());

  // Konfigurasi Firebase
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  // Sign In / Authentikasi Pengguna Firebase
  if (String(USER_EMAIL).length() > 0 && String(USER_PASSWORD).length() > 0) {
    // 1. Menggunakan Auth Email & Password
    auth.user.email = USER_EMAIL;
    auth.user.password = USER_PASSWORD;
  } else {
    // 2. Menggunakan Auth Anonim (Pastikan opsi Anonymous diaktifkan di Firebase Auth Console)
    config.signer.signup = true;
  }

  // Mengatur token & status koneksi kembali saat terputus
  config.token_status_callback = tokenStatusCallback;
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // Update Status Perangkat ke Firebase ketika pertama kali Booting / Online kembali
  if (Firebase.ready()) {
    String ipStr = WiFi.localIP().toString();
    Firebase.RTDB.setString(&fbdoWrite, devicePath + "/status", "online");
    Firebase.RTDB.setString(&fbdoWrite, devicePath + "/ipAddress", ipStr);
    Firebase.RTDB.setString(&fbdoWrite, devicePath + "/lastSeen", "Terhubung via ESP32");
    Serial.println("Berhasil memperbarui status IP ke Firebase!");
  }

  // Jalankan Stream Real-time agar relay merespons perintah web secara instan
  if (!Firebase.RTDB.beginStream(&fbdoStream, relayPath)) {
    Serial.printf("Gagal memulai Stream Firebase: %s\n", fbdoStream.errorReason().c_str());
  } else {
    Firebase.RTDB.setStreamCallback(&fbdoStream, streamCallback, streamTimeoutCallback);
    Serial.println("Koneksi Stream Real-time Firebase AKTIF!");
  }
}

void loop() {
  // Selalu periksa status Firebase
  if (Firebase.ready()) {
    
    // Kirim telemetri sensor DHT11/22 secara berkala tanpa memblokir stream
    if (millis() - lastSensorUpdate > sensorInterval) {
      lastSensorUpdate = millis();

      float t = dht.readTemperature();
      float h = dht.readHumidity();

      // Periksa apakah pembacaan DHT valid
      if (isnan(t) || isnan(h)) {
        Serial.println("Gagal membaca dari sensor DHT!");
        return;
      }

      Serial.printf("Mengirim Sensor - Suhu: %.1f°C, Kelembapan: %.1f%%\n", t, h);

      // Siapkan objek JSON untuk dikirim secara simultan
      FirebaseJson json;
      json.set("temperature", t);
      json.set("humidity", h);
      json.set("lastUpdate", String(millis() / 1000) + " detik runtime"); // Atau format dengan waktu NTP

      // Update node /sensor di Realtime Database
      if (Firebase.RTDB.updateNode(&fbdoWrite, sensorPath, &json)) {
        Serial.println("Data sensor berhasil dikirim ke Firebase RTDB!");
      } else {
        Serial.printf("Gagal mengirim data sensor: %s\n", fbdoWrite.errorReason().c_str());
      }

      // Opsional: perbarui heartbeat lastSeen
      Firebase.RTDB.setString(&fbdoWrite, devicePath + "/lastSeen", "Aktif: " + String(millis() / 60000) + " menit");
    }
  }
}
