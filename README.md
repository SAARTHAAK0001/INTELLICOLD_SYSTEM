# ❄️ IntelliCold: AI-Powered Predictive Cold Chain Spoilage Monitoring System

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=flat&logo=react)](https://reactjs.org/)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn-F7931E?style=flat&logo=scikit-learn)](https://scikit-learn.org/)
[![ESP32](https://img.shields.io/badge/Hardware-ESP32%20IoT-E7352C?style=flat&logo=espressif)](https://www.espressif.com/)
[![Leaflet](https://img.shields.io/badge/Maps-Leaflet.js-199900?style=flat&logo=leaflet)](https://leafletjs.com/)
[![Git LFS](https://img.shields.io/badge/Storage-Git%20LFS-grey?style=flat&logo=git-lfs)](https://git-lfs.github.com/)

**IntelliCold** is an end-to-end intelligent cold chain logistics and shelf-life prediction platform. By combining **ESP32 IoT multi-sensor telemetry**, **closed-loop thermoelectric cooling (PWM/Peltier)**, and **multi-target Machine Learning models**, IntelliCold predicts perishable spoilage before it occurs, recommends preventive interventions, and provides real-time shipment monitoring on an interactive geospatial dashboard.

---

## 📌 Table of Contents
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Machine Learning Pipeline](#-machine-learning-pipeline)
- [Hardware & IoT Integration](#-hardware--iot-integration)
- [Repository Structure](#-repository-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Hardware / Firmware Setup](#hardware--firmware-setup)
- [API Reference](#-api-reference)
- [Supported Perishables & Compliance](#-supported-perishables--compliance)
- [Contributors](#-contributors)

---

## 🚀 Key Features

* **⚡ Real-Time IoT Telemetry**: Continuous ingestion of temperature, relative humidity, volatile gases (NH3, H2S, CO2), and ethylene levels via ESP32.
* **🧠 Multi-Target AI Spoilage Engine**:
  - **Spoilage Risk Classifier**: Low, Medium, High, or Critical.
  - **Remaining Shelf-Life Regressor**: Real-time projection of hours until critical spoilage.
  - **Quality Index Regressor**: Continuous perishable quality score (0–100%).
  - **Prescriptive Decision Engine**: Automated intervention actions (*Maintain Cold Chain*, *Increase Cooling*, *Expedite Delivery*, *Reroute*).
* **🔄 Closed-Loop Actuator Control**: Dynamically adjusts PWM duty cycles to drive a Peltier module (TEC1-12706) via MOSFET logic to stabilize temperature anomalies autonomously.
* **🗺️ Geospatial Fleet Dashboard**: Live vehicle tracking using Leaflet and OpenStreetMap, with breadcrumb trails, GPS geofencing, and transit progress visualization.
* **📊 Time-Series Analytics**: Interactive Recharts graphs monitoring thermal spikes, gas concentration thresholds, and quality decay curves.
* **🥗 FSSAI-Compliant Thresholds**: Pre-configured baseline temperatures and safe tolerances for 25+ fruits, vegetables, dairy, and pharmaceuticals.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph IoT ["IoT Telemetry & Edge Actuation"]
        DHT["DHT22 (Temp & Humidity)"] --> ESP["ESP32 Microcontroller"]
        MQ["MQ-135 (Gas & Air Quality)"] --> ESP
        ESP -- "HTTP POST (JSON Telemetry)" --> API["FastAPI Backend (:5000)"]
        ESP <-- "PWM Duty Cycle Feedback" -- MOS["IRLZ44N MOSFET + TEC1-12706 Peltier"]
    end

    subgraph Backend ["FastAPI Server & ML Engine"]
        API --> DB[(SQLite: sensor_data.db)]
        API --> PRE["ml_model/predict.py"]
        PRE --> M1["Risk Classifier (RF)"]
        PRE --> M2["Quality Regressor (RF)"]
        PRE --> M3["Time-to-Spoilage Regressor (GBM)"]
        PRE --> M4["Action Decision Engine (RF)"]
    end

    subgraph Frontend ["Web Dashboard (React 18)"]
        UI["React Dashboard UI"] <-->|REST API / Polling| API
        UI --> MAP["Leaflet / OpenStreetMap Route Tracking"]
        UI --> CRT["Recharts Time-Series Charts"]
        UI --> ACT["Live Action & Spoilage Alerting"]
    end
```

---

## 🧠 Machine Learning Pipeline

The predictive engine processes both raw sensor inputs and engineered environmental stress indices:

1. **Engineered Features**:
   - `temp_excess`: Deviation above FSSAI safe threshold.
   - `temp_range`: Difference between shipment maximum and average temperature.
   - `gas_stress_index`: Weighted aggregate of Ammonia ($NH_3$), Hydrogen Sulfide ($H_2S$), and Ethylene.
   - `thermal_load`: Cumulative degree-hours combined with relative humidity.
   - `cumulative_damage_index`: Exponential decay factor modeling biological respiration rate.

2. **Models Produced (`backend/ml_model/models/`)**:
   - `risk_model.pkl`: Random Forest classifier mapping environmental telemetry to risk tiers.
   - `quality_model.pkl`: Random Forest regressor calculating instantaneous quality index ($0-100\%$).
   - `time_model.pkl`: Gradient Boosting regressor computing remaining safe shelf-life in hours.
   - `action_model.pkl`: Prescriptive multi-class classifier recommending logistical or cooling actions.
   - `scaler.pkl`: StandardScaler fitted on 20+ numerical & encoded features.

> **Note**: Model files are version-controlled using **Git LFS** (`*.pkl`).

---

## 🔌 Hardware & IoT Integration

| Component | Specification / Model | Function |
| :--- | :--- | :--- |
| **Microcontroller** | ESP32 30-pin DevKit V1 | Collects sensor data, computes edge state, sends HTTP payloads |
| **Temperature & Humidity** | DHT22 (AM2302) | High-precision thermal and moisture tracking |
| **Gas Detection** | MQ-135 Gas Sensor | Measures spoilage gases ($CO_2$, Ammonia, VOCs, Ethylene proxy) |
| **Cooling Element** | TEC1-12706 Peltier Module | Thermoelectric heat pump for active chamber cooling |
| **Switching / Driver** | IRLZ44N N-Channel MOSFET | High-speed logic-level PWM driver (5 kHz, 8-bit) |
| **Power Supply** | 12V 10A DC SMPS | Powers Peltier module and cooling heatsink fans |

Firmware is located at [`hardware/esp32_firmware.ino`](file:///hardware/esp32_firmware.ino).

---

## 📂 Repository Structure

```text
Intellicold/
├── backend/
│   ├── app.py                     # Main FastAPI application and REST endpoints
│   ├── requirements.txt           # Python dependencies
│   ├── sensor_data.db             # SQLite database for shipments and telemetry
│   ├── ml_model/
│   │   ├── predict.py             # Inference pipeline & feature preparation
│   │   ├── decision_engine.py     # Action recommendation & prioritization logic
│   │   ├── models/                # Pre-trained models (tracked via Git LFS)
│   │   │   ├── risk_model.pkl
│   │   │   ├── quality_model.pkl
│   │   │   ├── time_model.pkl
│   │   │   └── action_model.pkl
│   │   └── pipeline/
│   │       └── step6_train.py     # Training and evaluation script
│   └── test_api_endpoints.py      # Automated API verification test suite
├── frontend/
│   ├── package.json               # React dependencies & scripts
│   ├── public/                    # Static assets & HTML template
│   └── src/
│       ├── App.js                 # Dashboard layout & routing
│       ├── components/            # Map, charts, telemetry drawers, cards
│       └── services/              # API client and telemetry fetchers
├── hardware/
│   └── esp32_firmware.ino         # ESP32 Arduino firmware for sensors & PWM Peltier
├── docs/                          # Project documentation & reference material
├── .gitattributes                 # Git LFS tracking configuration (*.pkl)
└── .gitignore                     # Git ignore rules
```

---

## 🛠️ Getting Started

### Prerequisites
* **Python 3.10+**
* **Node.js 18+ & npm**
* **Git & Git LFS** (`git lfs install`)
* **Arduino IDE** (if uploading firmware to ESP32)

---

### Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Create and activate a virtual environment**:
   ```bash
   # Windows (PowerShell)
   python -m venv .venv
   .venv\Scripts\activate

   # Linux / macOS
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Launch the FastAPI server**:
   ```bash
   python app.py
   ```
   The backend will start at `http://localhost:5000` (API documentation available at `http://localhost:5000/docs`).

---

### Frontend Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install npm dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   The interactive dashboard will open at `http://localhost:3000`.

---

### Hardware / Firmware Setup

1. Open [`hardware/esp32_firmware.ino`](file:///hardware/esp32_firmware.ino) in Arduino IDE.
2. Install required libraries:
   - `DHT sensor library` by Adafruit
   - `ArduinoJson` (v6+)
3. Update your WiFi credentials and backend IP:
   ```cpp
   const char* WIFI_SSID     = "YOUR_WIFI_SSID";
   const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
   const char* BACKEND_IP    = "192.168.X.X"; // Local IP of backend server
   const int   BACKEND_PORT  = 5000;
   ```
4. Connect your ESP32 via USB and upload the sketch.

---

## 📡 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/shipments` | Retrieve all active shipments with latest telemetry and risk scores |
| `GET` | `/api/shipments/{id}` | Detailed shipment record, route history, and status |
| `POST` | `/api/sensor/update` | Ingest real-time sensor packet from ESP32 |
| `POST` | `/api/predict` | Run on-demand ML spoilage prediction on custom sensor parameters |
| `GET` | `/api/shipments/{id}/history` | Historical sensor logs (temperature, humidity, gases) |
| `GET` | `/api/routes` | Active GPS routes and breadcrumbs for map rendering |

---

## 🍎 Supported Perishables & Compliance

IntelliCold implements baseline safe storage temperature boundaries based on **FSSAI** guidelines:

| Category | Commodities | Ideal Temperature Range |
| :--- | :--- | :--- |
| **Cold Fruits** | Apple, Grapes, Strawberry | $0^\circ\text{C} - 2^\circ\text{C}$ |
| **Tropical Fruits** | Mango, Banana, Papaya, Pineapple | $10^\circ\text{C} - 14^\circ\text{C}$ |
| **Vegetables** | Spinach, Broccoli, Cabbage, Carrot | $0^\circ\text{C} - 4^\circ\text{C}$ |
| **Dairy & Poultry** | Milk, Butter, Yogurt, Chicken, Seafood | $1^\circ\text{C} - 4^\circ\text{C}$ |
| **Pharmaceuticals** | Vaccines, Insulin | $2^\circ\text{C} - 8^\circ\text{C}$ |

---

## 👩‍💻 Author
- **Purva Salunke** ([@Purvasalunk1344](https://github.com/Purvasalunk1344))
