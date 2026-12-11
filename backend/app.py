# # # """
# # # IntelliCold — FastAPI Backend (FIXED VERSION)
# # # Run: python app.py
# # # API runs on http://localhost:5000

# # # FIXES:
# # # 1. Updated Pydantic .dict() to .model_dump() (Pydantic V2)
# # # 2. Fixed feature count to match models (20 features, not 21)
# # # 3. Removed duplicate model definitions
# # # """

# # # from fastapi import FastAPI, HTTPException
# # # from fastapi.middleware.cors import CORSMiddleware
# # # import sqlite3, os, sys, random
# # # from datetime import datetime
# # # import uvicorn
# # # from typing import Optional
# # # from pydantic import BaseModel

# # # # ── Import ML modules ──
# # # sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ml_model'))
# # # from ml_model.predict import predict
# # # from ml_model.decision_engine import get_actions, prioritize_shipments

# # # app = FastAPI()

# # # # CORS
# # # app.add_middleware(
# # #     CORSMiddleware,
# # #     allow_origins=["*"],
# # #     allow_credentials=True,
# # #     allow_methods=["*"],
# # #     allow_headers=["*"],
# # # )

# # # DB_PATH = os.path.join(os.path.dirname(__file__), 'sensor_data.db')

# # # # ══════════════════════════════════════════════════════════════
# # # # PYDANTIC MODELS
# # # # ══════════════════════════════════════════════════════════════

# # # class RouteRequest(BaseModel):
# # #     origin: str
# # #     destination: str
# # #     shipment_id: Optional[str] = None
# # #     vehicle_type: Optional[str] = "reefer_truck"
# # #     distance_km: Optional[float] = 0

# # # class EmissionRequest(BaseModel):
# # #     distance_km: float
# # #     vehicle_type: str = "reefer_truck"

# # # class PredictionRequest(BaseModel):
# # #     avg_temp_c: float
# # #     humidity_percent: float
# # #     transport_duration_hr: float
# # #     product_type: str
# # #     ethylene_ppm: Optional[float] = 5.0
# # #     co2_ppm: Optional[float] = 500.0
# # #     nh3_ppm: Optional[float] = 2.0
# # #     h2s_ppm: Optional[float] = 0.2

# # # class SensorUpdateRequest(BaseModel):
# # #     temperature: float
# # #     humidity: float
# # #     ethylene: Optional[float] = 5.0
# # #     co2: Optional[float] = 500.0
# # #     nh3: Optional[float] = 2.0
# # #     h2s: Optional[float] = 0.2

# # # # ══════════════════════════════════════════════════════════════
# # # # DATABASE FUNCTIONS
# # # # ══════════════════════════════════════════════════════════════

# # # def init_db():
# # #     conn = sqlite3.connect(DB_PATH)
# # #     c = conn.cursor()
# # #     c.execute('''
# # #         CREATE TABLE IF NOT EXISTS sensor_readings (
# # #             id INTEGER PRIMARY KEY AUTOINCREMENT,
# # #             shipment_id TEXT NOT NULL,
# # #             timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
# # #             temperature REAL,
# # #             humidity REAL
# # #         )
# # #     ''')
# # #     c.execute('''
# # #         CREATE TABLE IF NOT EXISTS shipments (
# # #             id TEXT PRIMARY KEY,
# # #             name TEXT,
# # #             origin TEXT,
# # #             destination TEXT,
# # #             distance_km REAL,
# # #             product_type TEXT,
# # #             started_at DATETIME DEFAULT CURRENT_TIMESTAMP
# # #         )
# # #     ''')
# # #     conn.commit()
# # #     conn.close()

# # # def insert_reading(shipment_id, temperature, humidity):
# # #     conn = sqlite3.connect(DB_PATH)
# # #     conn.execute(
# # #         'INSERT INTO sensor_readings (shipment_id, temperature, humidity) VALUES (?,?,?)',
# # #         (shipment_id, temperature, humidity)
# # #     )
# # #     conn.commit()
# # #     conn.close()

# # # def get_readings(shipment_id, limit=50):
# # #     conn = sqlite3.connect(DB_PATH)
# # #     rows = conn.execute(
# # #         '''SELECT timestamp, temperature, humidity
# # #            FROM sensor_readings
# # #            WHERE shipment_id=?
# # #            ORDER BY timestamp DESC LIMIT ?''',
# # #         (shipment_id, limit)
# # #     ).fetchall()
# # #     conn.close()
# # #     return [{'timestamp': r[0], 'temperature': r[1], 'humidity': r[2]} for r in rows]

# # # # ══════════════════════════════════════════════════════════════
# # # # DEMO DATA
# # # # ══════════════════════════════════════════════════════════════

# # # DEMO_SHIPMENTS = [
# # #     {'id': 'S001', 'name': 'Vaccine Batch A', 'origin': 'Mumbai', 'destination': 'Delhi',
# # #      'distance_km': 1400, 'product_type': 'vaccines', 'vehicle_type': 'reefer_truck'},
# # #     {'id': 'S002', 'name': 'Dairy Cargo B', 'origin': 'Pune', 'destination': 'Nashik',
# # #      'distance_km': 210, 'product_type': 'milk', 'vehicle_type': 'insulated_van'},
# # #     {'id': 'S003', 'name': 'Pharma Lot C', 'origin': 'Surat', 'destination': 'Chennai',
# # #      'distance_km': 1460, 'product_type': 'meat', 'vehicle_type': 'open_truck'},
# # # ]

# # # sim_state = {
# # #     'S001': {'avg_temp_c': 3.5, 'max_temp_c': 5.0, 'origin_temp_c': 2.0,
# # #              'humidity_percent': 60, 'transport_duration_hr': 4, 'distance_km': 1400,
# # #              'vehicle_type': 'reefer_truck', 'product_type': 'vaccines',
# # #              'nh3_ppm': 1.0, 'h2s_ppm': 0.05, 'co2_ppm': 400, 'ethylene_ppm': 0.5,
# # #              'temp_deviation_degree_hr': 2.0, 'cumulative_damage_index': 0.05},
# # #     'S002': {'avg_temp_c': 7.0, 'max_temp_c': 12.0, 'origin_temp_c': 4.0,
# # #              'humidity_percent': 78, 'transport_duration_hr': 18, 'distance_km': 210,
# # #              'vehicle_type': 'insulated_van', 'product_type': 'milk',
# # #              'nh3_ppm': 4.0, 'h2s_ppm': 0.4, 'co2_ppm': 550, 'ethylene_ppm': 5.0,
# # #              'temp_deviation_degree_hr': 25.0, 'cumulative_damage_index': 0.4},
# # #     'S003': {'avg_temp_c': 10.5, 'max_temp_c': 15.0, 'origin_temp_c': 3.0,
# # #              'humidity_percent': 85, 'transport_duration_hr': 36, 'distance_km': 1460,
# # #              'vehicle_type': 'open_truck', 'product_type': 'meat',
# # #              'nh3_ppm': 8.0, 'h2s_ppm': 1.2, 'co2_ppm': 700, 'ethylene_ppm': 0.0,
# # #              'temp_deviation_degree_hr': 90.0, 'cumulative_damage_index': 2.8},
# # # }

# # # def evolve_state(sid):
# # #     s = sim_state[sid]
# # #     s['avg_temp_c'] = round(s['avg_temp_c'] + random.uniform(-0.1, 0.25), 2)
# # #     s['max_temp_c'] = round(max(s['max_temp_c'], s['avg_temp_c'] + random.uniform(0.5, 1.5)), 2)
# # #     s['humidity_percent'] = round(min(99, max(40, s['humidity_percent'] + random.uniform(-0.5, 0.5))), 1)
# # #     s['transport_duration_hr'] = round(s['transport_duration_hr'] + 0.083, 2)
# # #     s['temp_deviation_degree_hr'] = round(s['temp_deviation_degree_hr'] + (0.5 if s['avg_temp_c'] > 4 else 0), 2)
# # #     s['cumulative_damage_index'] = round(s['cumulative_damage_index'] + (0.01 if s['avg_temp_c'] > 4 else 0), 3)
# # #     s['nh3_ppm'] = round(max(0, s['nh3_ppm'] + random.uniform(-0.05, 0.1)), 2)
# # #     return s

# # # # ══════════════════════════════════════════════════════════════
# # # # EXISTING API ROUTES
# # # # ══════════════════════════════════════════════════════════════

# # # @app.post("/api/sensor")
# # # async def receive_sensor(data: dict):
# # #     sid = data.get('shipment_id', 'S001')
# # #     temp = float(data['temperature'])
# # #     hum = float(data['humidity'])
# # #     insert_reading(sid, temp, hum)
# # #     if sid in sim_state:
# # #         sim_state[sid]['avg_temp_c'] = temp
# # #         sim_state[sid]['humidity_percent'] = hum
# # #     return {'status': 'ok', 'message': 'Reading saved'}

# # # @app.get("/api/shipments")
# # # async def get_shipments_endpoint():
# # #     result = []
# # #     for ship in DEMO_SHIPMENTS:
# # #         sid = ship['id']
# # #         state = evolve_state(sid)
# # #         pred = predict(state)
# # #         actions = get_actions(pred, ship['distance_km'])
# # #         readings = get_readings(sid, limit=20)
        
# # #         result.append({
# # #             **ship,
# # #             'quality_remaining': pred['quality_remaining'],
# # #             'risk_level': pred['risk_level'],
# # #             'risk_index': pred['risk_index'],
# # #             'hours_to_spoilage': pred['hours_to_spoilage'],
# # #             'recommended_action': pred['recommended_action'],
# # #             'risk_probabilities': pred['risk_probabilities'],
# # #             'actions': actions,
# # #             'readings': readings,
# # #             'features': {
# # #                 'avg_temp_c': state['avg_temp_c'],
# # #                 'humidity_percent': state['humidity_percent'],
# # #                 'temp_deviation_degree_hr': state['temp_deviation_degree_hr'],
# # #                 'cumulative_damage_index': state['cumulative_damage_index'],
# # #                 'transport_duration_hr': state['transport_duration_hr'],
# # #                 'nh3_ppm': state['nh3_ppm'],
# # #             },
# # #         })
    
# # #     ranked = prioritize_shipments([{
# # #         'id': r['id'], 'name': r['name'], 'risk_index': r['risk_index'],
# # #         'quality_remaining': r['quality_remaining'], 'hours_to_spoilage': r['hours_to_spoilage'],
# # #         'distance_km': r['distance_km'],
# # #     } for r in result])
    
# # #     rank_map = {r['id']: i + 1 for i, r in enumerate(ranked)}
# # #     for r in result:
# # #         r['priority_rank'] = rank_map[r['id']]
    
# # #     return result

# # # @app.get("/api/shipment/{sid}/history")
# # # async def get_history(sid: str):
# # #     return get_readings(sid, limit=100)

# # # @app.post("/api/simulate/spike/{sid}")
# # # async def simulate_spike(sid: str):
# # #     if sid in sim_state:
# # #         sim_state[sid]['avg_temp_c'] += 7.0
# # #         sim_state[sid]['max_temp_c'] += 8.0
# # #         sim_state[sid]['temp_deviation_degree_hr'] += 30.0
# # #         sim_state[sid]['cumulative_damage_index'] += 1.5
# # #         sim_state[sid]['nh3_ppm'] += 3.0
# # #         return {'status': 'spike injected', 'shipment': sid}
# # #     return {'status': 'error', 'message': 'Shipment not found'}

# # # @app.get("/api/status")
# # # async def status():
# # #     return {
# # #         'status': 'running',
# # #         'timestamp': datetime.now().isoformat(),
# # #         'shipments': len(DEMO_SHIPMENTS),
# # #         'models': 'loaded',
# # #     }

# # # # ══════════════════════════════════════════════════════════════
# # # # ML PREDICTION ENDPOINTS (FIXED)
# # # # ══════════════════════════════════════════════════════════════

# # # @app.post("/api/predict")
# # # async def get_prediction_endpoint(request: PredictionRequest):
# # #     """General ML Prediction endpoint"""
# # #     try:
# # #         # FIX: Use model_dump() instead of dict()
# # #         data = request.model_dump()
# # #         prediction = predict(data)
        
# # #         return {
# # #             'success': True,
# # #             'prediction': prediction,
# # #             'timestamp': datetime.now().isoformat()
# # #         }
# # #     except Exception as e:
# # #         print(f"[ERROR] Prediction failed: {e}")
# # #         import traceback
# # #         traceback.print_exc()
# # #         raise HTTPException(status_code=500, detail=str(e))


# # # @app.get("/api/shipments/{shipment_id}/predict")
# # # async def predict_shipment_endpoint(shipment_id: str):
# # #     """Get ML prediction for a specific shipment"""
# # #     try:
# # #         if shipment_id not in sim_state:
# # #             raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
        
# # #         state = sim_state[shipment_id]
# # #         prediction = predict(state)
# # #         shipment = next((s for s in DEMO_SHIPMENTS if s['id'] == shipment_id), None)
        
# # #         return {
# # #             'success': True,
# # #             'shipment_id': shipment_id,
# # #             'shipment_info': shipment,
# # #             'prediction': prediction,
# # #             'current_state': {
# # #                 'avg_temp_c': state['avg_temp_c'],
# # #                 'humidity_percent': state['humidity_percent'],
# # #                 'transport_duration_hr': state['transport_duration_hr'],
# # #             },
# # #             'timestamp': datetime.now().isoformat()
# # #         }
# # #     except HTTPException:
# # #         raise
# # #     except Exception as e:
# # #         print(f"[ERROR] Shipment prediction failed: {e}")
# # #         import traceback
# # #         traceback.print_exc()
# # #         raise HTTPException(status_code=500, detail=str(e))


# # # @app.post("/api/shipments/{shipment_id}/monitor")
# # # async def monitor_shipment_endpoint(shipment_id: str, sensor_data: SensorUpdateRequest):
# # #     """Update sensor data and get real-time prediction"""
# # #     try:
# # #         if shipment_id not in sim_state:
# # #             raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
        
# # #         # Update state
# # #         sim_state[shipment_id]['avg_temp_c'] = sensor_data.temperature
# # #         sim_state[shipment_id]['humidity_percent'] = sensor_data.humidity
# # #         sim_state[shipment_id]['ethylene_ppm'] = sensor_data.ethylene
# # #         sim_state[shipment_id]['co2_ppm'] = sensor_data.co2
# # #         sim_state[shipment_id]['nh3_ppm'] = sensor_data.nh3
# # #         sim_state[shipment_id]['h2s_ppm'] = sensor_data.h2s
        
# # #         insert_reading(shipment_id, sensor_data.temperature, sensor_data.humidity)
        
# # #         prediction = predict(sim_state[shipment_id])
# # #         alert_triggered = prediction['risk_index'] >= 2
        
# # #         if alert_triggered:
# # #             print(f"⚠️  ALERT for {shipment_id}: {prediction['recommended_action']}")
        
# # #         # FIX: Use model_dump() instead of dict()
# # #         return {
# # #             'success': True,
# # #             'shipment_id': shipment_id,
# # #             'prediction': prediction,
# # #             'alert_triggered': alert_triggered,
# # #             'sensor_data': sensor_data.model_dump(),
# # #             'timestamp': datetime.now().isoformat()
# # #         }
# # #     except HTTPException:
# # #         raise
# # #     except Exception as e:
# # #         print(f"[ERROR] Monitor update failed: {e}")
# # #         import traceback
# # #         traceback.print_exc()
# # #         raise HTTPException(status_code=500, detail=str(e))


# # # @app.get("/api/health")
# # # async def health_check_endpoint():
# # #     """Health check endpoint"""
# # #     try:
# # #         test_data = {
# # #             'avg_temp_c': 5.0,
# # #             'humidity_percent': 70.0,
# # #             'transport_duration_hr': 1.0,
# # #             'product_type': 'milk'
# # #         }
# # #         predict(test_data)
        
# # #         return {
# # #             'status': 'healthy',
# # #             'ml_models': 'loaded',
# # #             'shipments_count': len(DEMO_SHIPMENTS),
# # #             'timestamp': datetime.now().isoformat()
# # #         }
# # #     except Exception as e:
# # #         print(f"[ERROR] Health check failed: {e}")
# # #         import traceback
# # #         traceback.print_exc()
# # #         raise HTTPException(status_code=500, detail=str(e))

# # # # ══════════════════════════════════════════════════════════════
# # # # ROUTE OPTIMIZATION ENDPOINTS
# # # # ══════════════════════════════════════════════════════════════

# # # @app.post("/api/route/optimize")
# # # async def optimize_route(request: RouteRequest):
# # #     """Calculate optimized route"""
# # #     distance_km = request.distance_km or 500
# # #     speed_map = {'reefer_truck': 65, 'insulated_van': 55, 'open_truck': 70}
# # #     speed = speed_map.get(request.vehicle_type, 60)
# # #     estimated_hours = round(distance_km / speed, 1)
    
# # #     fuel_consumption_per_km = {'reefer_truck': 0.35, 'insulated_van': 0.28, 'open_truck': 0.40}.get(request.vehicle_type, 0.35)
# # #     fuel_liters = round(distance_km * fuel_consumption_per_km, 2)
# # #     co2_kg = round(fuel_liters * 2.68, 2)
    
# # #     return {
# # #         "status": "success",
# # #         "data": {
# # #             "origin": request.origin,
# # #             "destination": request.destination,
# # #             "distance_km": distance_km,
# # #             "estimated_hours": estimated_hours,
# # #             "vehicle_type": request.vehicle_type,
# # #             "fuel_liters": fuel_liters,
# # #             "co2_emission_kg": co2_kg,
# # #         }
# # #     }

# # # @app.post("/api/v1/map/emission")
# # # async def calculate_emission(request: EmissionRequest):
# # #     """Calculate CO2 emissions"""
# # #     emission_factors = {'reefer_truck': 0.95, 'insulated_van': 0.75, 'open_truck': 1.05}
# # #     emission_factor = emission_factors.get(request.vehicle_type, 0.85)
# # #     total_emission = round(request.distance_km * emission_factor, 2)
    
# # #     return {
# # #         "status": "success",
# # #         "data": {
# # #             "emission": total_emission,
# # #             "distance_km": request.distance_km,
# # #             "vehicle_type": request.vehicle_type,
# # #             "emission_factor": emission_factor
# # #         }
# # #     }

# # # @app.get("/api/v1/map/emission")
# # # async def get_emission_info():
# # #     return {"status": "success", "data": {"emission": 0, "route": [], "message": "Use POST method"}}

# # # @app.get("/api/route/cities")
# # # async def get_cities():
# # #     cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune',
# # #               'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore']
# # #     return {"status": "success", "data": cities}

# # # @app.post("/api/route/priority")
# # # async def get_priority_routes(shipment_ids: list):
# # #     all_shipments = []
# # #     for ship in DEMO_SHIPMENTS:
# # #         if ship['id'] not in shipment_ids:
# # #             continue
# # #         state = sim_state.get(ship['id'], {})
# # #         pred = predict(state)
# # #         all_shipments.append({
# # #             "id": ship['id'], "name": ship['name'], "origin": ship['origin'],
# # #             "destination": ship['destination'], "distance_km": ship['distance_km'],
# # #             "risk_index": pred['risk_index'], "hours_to_spoilage": pred['hours_to_spoilage'],
# # #             "quality_remaining": pred['quality_remaining']
# # #         })
    
# # #     sorted_shipments = sorted(all_shipments, key=lambda x: (x['risk_index'], -x['hours_to_spoilage']), reverse=True)
    
# # #     return {
# # #         "status": "success",
# # #         "data": {
# # #             "priority_sequence": sorted_shipments,
# # #             "total_distance": sum(s['distance_km'] for s in sorted_shipments),
# # #             "critical_count": sum(1 for s in sorted_shipments if s['risk_index'] >= 3)
# # #         }
# # #     }

# # # # ══════════════════════════════════════════════════════════════
# # # # START SERVER
# # # # ══════════════════════════════════════════════════════════════

# # # if __name__ == '__main__':
# # #     print("=" * 55)
# # #     print("  IntelliCold Backend Starting...")
# # #     print("=" * 55)
# # #     init_db()
# # #     print("  ✅ Database initialised")
# # #     print("  ✅ ML models loaded")
# # #     print("  ✅ API running at http://localhost:5000")
# # #     print("=" * 55)
    
# # #     uvicorn.run(app, host="0.0.0.0", port=5000)

# # """
# # IntelliCold — Complete FastAPI Backend
# # Run: python app.py
# # API runs on http://localhost:5000
# # """

# # from fastapi import FastAPI, HTTPException
# # from fastapi.middleware.cors import CORSMiddleware
# # import sqlite3, os, sys, random, csv
# # from datetime import datetime
# # import uvicorn
# # from typing import Optional
# # from pydantic import BaseModel

# # # ── Import ML modules ──
# # sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ml_model'))
# # from ml_model.predict import predict
# # from ml_model.decision_engine import get_actions, prioritize_shipments

# # app = FastAPI(title="IntelliCold API", version="1.0.0")

# # # CORS
# # app.add_middleware(
# #     CORSMiddleware,
# #     allow_origins=["*"],
# #     allow_credentials=True,
# #     allow_methods=["*"],
# #     allow_headers=["*"],
# # )

# # DB_PATH = os.path.join(os.path.dirname(__file__), 'sensor_data.db')
# # TEST_LOG_PATH = os.path.join(os.path.dirname(__file__), 'banana_test_proof.csv')

# # # ── CSV Proof Logger ──────────────────────────────────────────
# # TEST_CSV_HEADERS = [
# #     'timestamp', 'shipment_id',
# #     'temperature_c', 'humidity_pct', 'co2_ppm', 'nh3_ppm', 'h2s_ppm', 'ethylene_ppm',
# #     'risk_index', 'risk_level', 'quality_remaining_pct', 'hours_to_spoilage',
# #     'recommended_action', 'cooling_pwm', 'cooling_mode'
# # ]

# # def log_test_proof(sid, temp, hum, co2, nh3, h2s, eth, prediction, pwm_value, mode):
# #     """Append one row to the banana test proof CSV."""
# #     file_exists = os.path.isfile(TEST_LOG_PATH)
# #     with open(TEST_LOG_PATH, 'a', newline='') as f:
# #         w = csv.writer(f)
# #         if not file_exists:
# #             w.writerow(TEST_CSV_HEADERS)
# #         w.writerow([
# #             datetime.now().isoformat(),
# #             sid, temp, hum, co2, nh3, h2s, eth,
# #             prediction['risk_index'],
# #             prediction['risk_level'],
# #             prediction['quality_remaining'],
# #             prediction['hours_to_spoilage'],
# #             prediction.get('recommended_action', ''),
# #             pwm_value, mode
# #         ])

# # # ══════════════════════════════════════════════════════════════
# # # PYDANTIC MODELS
# # # ══════════════════════════════════════════════════════════════

# # class PredictionRequest(BaseModel):
# #     avg_temp_c: float
# #     humidity_percent: float
# #     transport_duration_hr: float
# #     product_type: str
# #     ethylene_ppm: Optional[float] = 5.0
# #     co2_ppm: Optional[float] = 500.0
# #     nh3_ppm: Optional[float] = 2.0
# #     h2s_ppm: Optional[float] = 0.2

# # class SensorUpdateRequest(BaseModel):
# #     temperature: float
# #     humidity: float
# #     ethylene: Optional[float] = 5.0
# #     co2: Optional[float] = 500.0
# #     nh3: Optional[float] = 2.0
# #     h2s: Optional[float] = 0.2

# # class RouteRequest(BaseModel):
# #     origin: str
# #     destination: str
# #     shipment_id: Optional[str] = None
# #     vehicle_type: Optional[str] = "reefer_truck"
# #     distance_km: Optional[float] = 0

# # class EmissionRequest(BaseModel):
# #     distance_km: float
# #     vehicle_type: str = "reefer_truck"

# # class NewShipmentRequest(BaseModel):
# #     id: str
# #     name: str
# #     origin: str
# #     destination: str
# #     distance_km: float
# #     product_type: str
# #     vehicle_type: str
# #     qty_kg: float
# #     value_per_kg: float
# #     features: dict

# # # ══════════════════════════════════════════════════════════════
# # # DATABASE FUNCTIONS
# # # ══════════════════════════════════════════════════════════════

# # def init_db():
# #     conn = sqlite3.connect(DB_PATH)
# #     c = conn.cursor()
# #     c.execute('''
# #         CREATE TABLE IF NOT EXISTS sensor_readings (
# #             id          INTEGER PRIMARY KEY AUTOINCREMENT,
# #             shipment_id TEXT NOT NULL,
# #             timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP,
# #             temperature REAL,
# #             humidity    REAL,
# #             co2_ppm     REAL DEFAULT 0,
# #             nh3_ppm     REAL DEFAULT 0,
# #             h2s_ppm     REAL DEFAULT 0,
# #             ethylene_ppm REAL DEFAULT 0
# #         )
# #     ''')
# #     # Migrate existing DBs that may lack the gas columns
# #     existing_cols = [row[1] for row in c.execute("PRAGMA table_info(sensor_readings)").fetchall()]
# #     for col, default in [('co2_ppm', 0), ('nh3_ppm', 0), ('h2s_ppm', 0), ('ethylene_ppm', 0)]:
# #         if col not in existing_cols:
# #             c.execute(f'ALTER TABLE sensor_readings ADD COLUMN {col} REAL DEFAULT {default}')
# #     c.execute('''
# #         CREATE TABLE IF NOT EXISTS shipments (
# #             id TEXT PRIMARY KEY,
# #             name TEXT,
# #             origin TEXT,
# #             destination TEXT,
# #             distance_km REAL,
# #             product_type TEXT,
# #             vehicle_type TEXT DEFAULT 'reefer_truck',
# #             qty_kg REAL DEFAULT 500,
# #             value_per_kg REAL DEFAULT 200,
# #             started_at DATETIME DEFAULT CURRENT_TIMESTAMP
# #         )
# #     ''')
# #     # Migrate existing DBs that may lack new shipment columns
# #     ship_cols = [row[1] for row in c.execute("PRAGMA table_info(shipments)").fetchall()]
# #     for col, dtype, default in [('vehicle_type', 'TEXT', "'reefer_truck'"), ('qty_kg', 'REAL', '500'), ('value_per_kg', 'REAL', '200')]:
# #         if col not in ship_cols:
# #             c.execute(f'ALTER TABLE shipments ADD COLUMN {col} {dtype} DEFAULT {default}')
# #     conn.commit()
# #     conn.close()

# # def insert_reading(shipment_id, temperature, humidity,
# #                    co2_ppm=0.0, nh3_ppm=0.0, h2s_ppm=0.0, ethylene_ppm=0.0):
# #     conn = sqlite3.connect(DB_PATH)
# #     conn.execute(
# #         '''INSERT INTO sensor_readings
# #            (shipment_id, temperature, humidity, co2_ppm, nh3_ppm, h2s_ppm, ethylene_ppm)
# #            VALUES (?,?,?,?,?,?,?)''',
# #         (shipment_id, temperature, humidity, co2_ppm, nh3_ppm, h2s_ppm, ethylene_ppm)
# #     )
# #     conn.commit()
# #     conn.close()

# # def get_readings(shipment_id, limit=50):
# #     conn = sqlite3.connect(DB_PATH)
# #     rows = conn.execute(
# #         '''SELECT timestamp, temperature, humidity, co2_ppm, nh3_ppm, h2s_ppm, ethylene_ppm
# #            FROM sensor_readings
# #            WHERE shipment_id=?
# #            ORDER BY timestamp DESC LIMIT ?''',
# #         (shipment_id, limit)
# #     ).fetchall()
# #     conn.close()
# #     return [{
# #         'timestamp':    r[0],
# #         'temperature':  r[1],
# #         'humidity':     r[2],
# #         'co2_ppm':      r[3] or 0,
# #         'nh3_ppm':      r[4] or 0,
# #         'h2s_ppm':      r[5] or 0,
# #         'ethylene_ppm': r[6] or 0,
# #     } for r in rows]

# # # ── Shipment DB helpers ───────────────────────────────────────

# # def save_shipment_to_db(ship):
# #     """INSERT or REPLACE a shipment dict into the DB."""
# #     conn = sqlite3.connect(DB_PATH)
# #     conn.execute(
# #         '''INSERT OR REPLACE INTO shipments
# #            (id, name, origin, destination, distance_km, product_type, vehicle_type, qty_kg, value_per_kg)
# #            VALUES (?,?,?,?,?,?,?,?,?)''',
# #         (ship['id'], ship.get('name',''), ship.get('origin',''), ship.get('destination',''),
# #          ship.get('distance_km', 500), ship.get('product_type','milk'),
# #          ship.get('vehicle_type','reefer_truck'), ship.get('qty_kg', 500), ship.get('value_per_kg', 200))
# #     )
# #     conn.commit()
# #     conn.close()

# # def load_shipments_from_db():
# #     """Load all shipments from the DB, newest first."""
# #     conn = sqlite3.connect(DB_PATH)
# #     rows = conn.execute(
# #         'SELECT id, name, origin, destination, distance_km, product_type, vehicle_type, qty_kg, value_per_kg FROM shipments ORDER BY started_at'
# #     ).fetchall()
# #     conn.close()
# #     return [{
# #         'id': r[0], 'name': r[1], 'origin': r[2], 'destination': r[3],
# #         'distance_km': r[4] or 500, 'product_type': r[5] or 'milk',
# #         'vehicle_type': r[6] or 'reefer_truck', 'qty_kg': r[7] or 500, 'value_per_kg': r[8] or 200,
# #     } for r in rows]

# # def delete_shipment_from_db(sid):
# #     """Delete a shipment by ID."""
# #     conn = sqlite3.connect(DB_PATH)
# #     conn.execute('DELETE FROM shipments WHERE id=?', (sid,))
# #     conn.commit()
# #     conn.close()

# # # ══════════════════════════════════════════════════════════════
# # # SHIPMENT DATA (loaded from DB, seeded with defaults if empty)
# # # ══════════════════════════════════════════════════════════════

# # _DEFAULT_SHIPMENTS = [
# #     {'id': 'S001', 'name': 'Vaccine Batch A', 'origin': 'Mumbai', 'destination': 'Delhi',
# #      'distance_km': 1400, 'product_type': 'vaccines', 'vehicle_type': 'reefer_truck', 'qty_kg': 500, 'value_per_kg': 200},
# #     {'id': 'S002', 'name': 'Dairy Cargo B', 'origin': 'Pune', 'destination': 'Nashik',
# #      'distance_km': 210, 'product_type': 'milk', 'vehicle_type': 'insulated_van', 'qty_kg': 500, 'value_per_kg': 200},
# #     {'id': 'S003', 'name': 'Meat Shipment C', 'origin': 'Surat', 'destination': 'Chennai',
# #      'distance_km': 1460, 'product_type': 'meat', 'vehicle_type': 'reefer_truck', 'qty_kg': 500, 'value_per_kg': 200},
# # ]

# # def _init_shipments():
# #     """Load from DB; seed defaults if DB is empty."""
# #     init_db()
# #     loaded = load_shipments_from_db()
# #     if not loaded:
# #         for s in _DEFAULT_SHIPMENTS:
# #             save_shipment_to_db(s)
# #         loaded = list(_DEFAULT_SHIPMENTS)
# #     return loaded

# # DEMO_SHIPMENTS = _init_shipments()

# # sim_state = {
# #     'S001': {'avg_temp_c': 3.5, 'humidity_percent': 60, 'transport_duration_hr': 4,
# #              'product_type': 'vaccines', 'ethylene_ppm': 0.5, 'co2_ppm': 400,
# #              'nh3_ppm': 1.0, 'h2s_ppm': 0.05},
# #     'S002': {'avg_temp_c': 7.0, 'humidity_percent': 78, 'transport_duration_hr': 18,
# #              'product_type': 'milk', 'ethylene_ppm': 5.0, 'co2_ppm': 550,
# #              'nh3_ppm': 4.0, 'h2s_ppm': 0.4},
# #     'S003': {'avg_temp_c': 10.5, 'humidity_percent': 85, 'transport_duration_hr': 36,
# #              'product_type': 'meat', 'ethylene_ppm': 0.0, 'co2_ppm': 700,
# #              'nh3_ppm': 8.0, 'h2s_ppm': 1.2},
# # }

# # # ─── Tracks when REAL sensor data was last received (per shipment) ────────
# # sensor_last_update = {}   # sid -> datetime of last ESP32 POST
# # SENSOR_FRESHNESS_SECS = 120  # How long to trust real data before simulation resumes

# # DEFAULT_SIM_STATE = {
# #     'avg_temp_c': 5.0, 'humidity_percent': 65.0, 'transport_duration_hr': 0.0,
# #     'product_type': 'milk', 'ethylene_ppm': 2.0, 'co2_ppm': 420.0,
# #     'nh3_ppm': 1.5, 'h2s_ppm': 0.1,
# # }

# # def evolve_state(sid):
# #     """Return current sim state — use real sensor data if fresh, else simulate drift.
# #        Exposure hours are always computed from DB started_at timestamp."""
# #     # Auto-initialize new shipments so they don't blow up with KeyError
# #     if sid not in sim_state:
# #         sim_state[sid] = dict(DEFAULT_SIM_STATE)
# #         # Auto-detect product_type from DEMO_SHIPMENTS
# #         ship_match = next((s for s in DEMO_SHIPMENTS if s['id'] == sid), None)
# #         if ship_match:
# #             sim_state[sid]['product_type'] = ship_match.get('product_type', 'milk')
# #     s = sim_state[sid]

# #     # ── Calculate REAL exposure hours from DB started_at ──
# #     try:
# #         conn = sqlite3.connect(DB_PATH)
# #         row = conn.execute('SELECT started_at FROM shipments WHERE id=?', (sid,)).fetchone()
# #         conn.close()
# #         if row and row[0]:
# #             started = datetime.fromisoformat(row[0])
# #             elapsed = (datetime.now() - started).total_seconds() / 3600.0
# #             s['transport_duration_hr'] = round(max(0.0, elapsed), 2)
# #     except Exception:
# #         pass  # keep existing value if DB lookup fails

# #     last = sensor_last_update.get(sid)
# #     if last and (datetime.now() - last).total_seconds() < SENSOR_FRESHNESS_SECS:
# #         # Real ESP32 data is fresh — return exact sensor values, no drift
# #         return s

# #     # Simulation drift (no real hardware connected for this shipment)
# #     s['avg_temp_c'] = round(s['avg_temp_c'] + random.uniform(-0.1, 0.25), 2)
# #     s['humidity_percent'] = round(min(99, max(40, s['humidity_percent'] + random.uniform(-0.5, 0.5))), 1)
# #     s['nh3_ppm'] = round(max(0, s['nh3_ppm'] + random.uniform(-0.05, 0.1)), 2)
# #     return s


# # # ══════════════════════════════════════════════════════════════
# # # ML PREDICTION ENDPOINTS
# # # ══════════════════════════════════════════════════════════════

# # @app.post("/api/predict")
# # async def get_prediction_endpoint(request: PredictionRequest):
# #     """General ML Prediction endpoint"""
# #     try:
# #         data = request.model_dump()
# #         prediction = predict(data)
        
# #         return {
# #             'success': True,
# #             'prediction': prediction,
# #             'timestamp': datetime.now().isoformat()
# #         }
# #     except Exception as e:
# #         print(f"[ERROR] Prediction failed: {e}")
# #         import traceback
# #         traceback.print_exc()
# #         raise HTTPException(status_code=500, detail=str(e))


# # @app.get("/api/shipments/{shipment_id}/predict")
# # async def predict_shipment_endpoint(shipment_id: str):
# #     """Get ML prediction for specific shipment"""
# #     try:
# #         if shipment_id not in sim_state:
# #             raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
        
# #         state = sim_state[shipment_id]
# #         prediction = predict(state)
# #         shipment = next((s for s in DEMO_SHIPMENTS if s['id'] == shipment_id), None)
        
# #         return {
# #             'success': True,
# #             'shipment_id': shipment_id,
# #             'shipment_info': shipment,
# #             'prediction': prediction,
# #             'current_state': state,
# #             'timestamp': datetime.now().isoformat()
# #         }
# #     except HTTPException:
# #         raise
# #     except Exception as e:
# #         print(f"[ERROR] Shipment prediction failed: {e}")
# #         import traceback
# #         traceback.print_exc()
# #         raise HTTPException(status_code=500, detail=str(e))


# # @app.post("/api/shipments/{shipment_id}/monitor")
# # async def monitor_shipment_endpoint(shipment_id: str, sensor_data: SensorUpdateRequest):
# #     """Update sensor data and get real-time prediction"""
# #     try:
# #         if shipment_id not in sim_state:
# #             raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
        
# #         # Update state
# #         sim_state[shipment_id]['avg_temp_c'] = sensor_data.temperature
# #         sim_state[shipment_id]['humidity_percent'] = sensor_data.humidity
# #         sim_state[shipment_id]['ethylene_ppm'] = sensor_data.ethylene
# #         sim_state[shipment_id]['co2_ppm'] = sensor_data.co2
# #         sim_state[shipment_id]['nh3_ppm'] = sensor_data.nh3
# #         sim_state[shipment_id]['h2s_ppm'] = sensor_data.h2s
        
# #         insert_reading(shipment_id, sensor_data.temperature, sensor_data.humidity)
        
# #         prediction = predict(sim_state[shipment_id])
# #         alert_triggered = prediction['risk_index'] >= 2
        
# #         if alert_triggered:
# #             print(f"⚠️  ALERT for {shipment_id}: {prediction['recommended_action']}")
        
# #         return {
# #             'success': True,
# #             'shipment_id': shipment_id,
# #             'prediction': prediction,
# #             'alert_triggered': alert_triggered,
# #             'sensor_data': sensor_data.model_dump(),
# #             'timestamp': datetime.now().isoformat()
# #         }
# #     except HTTPException:
# #         raise
# #     except Exception as e:
# #         print(f"[ERROR] Monitor update failed: {e}")
# #         import traceback
# #         traceback.print_exc()
# #         raise HTTPException(status_code=500, detail=str(e))


# # def get_all_readings(shipment_id, limit=500):
# #     """Return all stored readings for a shipment, newest first."""
# #     conn = sqlite3.connect(DB_PATH)
# #     rows = conn.execute(
# #         '''SELECT timestamp, temperature, humidity, co2_ppm, nh3_ppm, h2s_ppm, ethylene_ppm
# #            FROM sensor_readings
# #            WHERE shipment_id=?
# #            ORDER BY timestamp DESC LIMIT ?''',
# #         (shipment_id, limit)
# #     ).fetchall()
# #     conn.close()
# #     return [{
# #         'timestamp':    r[0],
# #         'temperature':  r[1],
# #         'humidity':     r[2],
# #         'co2_ppm':      r[3] or 0,
# #         'nh3_ppm':      r[4] or 0,
# #         'h2s_ppm':      r[5] or 0,
# #         'ethylene_ppm': r[6] or 0,
# #     } for r in rows]

# # @app.get("/api/history/{shipment_id}")
# # async def get_history_endpoint(shipment_id: str, limit: int = 200):
# #     """Return full stored sensor history for a shipment."""
# #     readings = get_all_readings(shipment_id, limit=limit)
# #     return {"shipment_id": shipment_id, "count": len(readings), "readings": readings}

# # @app.get("/api/health")
# # async def health_check_endpoint():
# #     """Health check endpoint"""
# #     try:
# #         test_data = {
# #             'avg_temp_c': 5.0,
# #             'humidity_percent': 70.0,
# #             'transport_duration_hr': 1.0,
# #             'product_type': 'milk'
# #         }
# #         predict(test_data)
        
# #         return {
# #             'status': 'healthy',
# #             'ml_models': 'loaded',
# #             'shipments_count': len(DEMO_SHIPMENTS),
# #             'timestamp': datetime.now().isoformat()
# #         }
# #     except Exception as e:
# #         print(f"[ERROR] Health check failed: {e}")
# #         raise HTTPException(status_code=500, detail=str(e))

# # # ══════════════════════════════════════════════════════════════
# # # SHIPMENT MANAGEMENT ENDPOINTS
# # # ══════════════════════════════════════════════════════════════

# # @app.post("/api/sensor")
# # async def receive_sensor(data: dict):
# #     """
# #     Endpoint called by ESP32 every 30 seconds.
# #     Stores real sensor values, runs ML prediction,
# #     and returns prediction + cooling command to the ESP32.
# #     """
# #     sid = data.get('shipment_id', 'S001')
# #     temp = float(data.get('temperature', 5.0))
# #     hum  = float(data.get('humidity', 60.0))
# #     co2  = float(data.get('co2', 500.0))
# #     nh3  = float(data.get('nh3', 2.0))
# #     h2s  = float(data.get('h2s', 0.2))
# #     eth  = float(data.get('ethylene', 5.0))

# #     # 1. Store ALL sensor fields in SQLite
# #     insert_reading(sid, temp, hum, co2, nh3, h2s, eth)

# #     # 2. Update sim_state with ALL real sensor fields (auto-init if missing)
# #     if sid not in sim_state:
# #         ship_match = next((s for s in DEMO_SHIPMENTS if s['id'] == sid), None)
# #         sim_state[sid] = dict(DEFAULT_SIM_STATE)
# #         if ship_match:
# #             sim_state[sid]['product_type'] = ship_match.get('product_type', 'milk')
# #     sim_state[sid]['avg_temp_c']       = temp
# #     sim_state[sid]['humidity_percent'] = hum
# #     sim_state[sid]['co2_ppm']          = co2
# #     sim_state[sid]['nh3_ppm']          = nh3
# #     sim_state[sid]['h2s_ppm']          = h2s
# #     sim_state[sid]['ethylene_ppm']     = eth

# #     # 3. Mark fresh real-data timestamp (prevents evolve_state from overwriting)
# #     sensor_last_update[sid] = datetime.now()
# #     print(f"[ESP32] {sid}: T={temp}°C  H={hum}%  CO2={co2}ppm  NH3={nh3}ppm")

# #     # 4. Run ML prediction on the real sensor values
# #     try:
# #         state = sim_state.get(sid, {})
# #         prediction = predict(state)
# #         alert = prediction['risk_index'] >= 2
# #         if alert:
# #             print(f"⚠️  ALERT {sid}: {prediction['recommended_action']}")

# #         # 5. Compute cooling PWM command for Peltier
# #         pwm_map = {0: 51, 1: 128, 2: 204, 3: 255}
# #         pwm_value = pwm_map.get(prediction['risk_index'], 51)
# #         if prediction['quality_remaining'] < 30:
# #             pwm_value = max(pwm_value, 204)
# #         if temp > 15:
# #             pwm_value = max(pwm_value, 153)  # pre-cool at 60%

# #         mode_map = {51: 'MAINTAIN', 128: 'MODERATE', 204: 'STRONG', 255: 'CRITICAL'}
# #         mode = mode_map.get(pwm_value, 'MAINTAIN')

# #         # 6. Log to CSV proof file for banana cold-chain test
# #         log_test_proof(sid, temp, hum, co2, nh3, h2s, eth, prediction, pwm_value, mode)

# #         return {
# #             'status': 'ok',
# #             'shipment_id': sid,
# #             'prediction': {
# #                 'risk_index':        prediction['risk_index'],
# #                 'risk_level':        prediction['risk_level'],
# #                 'quality_remaining': prediction['quality_remaining'],
# #                 'hours_to_spoilage': prediction['hours_to_spoilage'],
# #                 'recommended_action': prediction.get('recommended_action', ''),
# #             },
# #             'cooling_action': {
# #                 'pwm_value': pwm_value,
# #                 'mode':      mode,
# #                 'reason':    f"risk={prediction['risk_level']}, quality={prediction['quality_remaining']:.1f}%"
# #             },
# #             'alert_triggered': alert,
# #             'timestamp': datetime.now().isoformat()
# #         }

# #     except Exception as e:
# #         print(f"[ERROR] ML prediction in /api/sensor failed: {e}")
# #         return {'status': 'ok', 'message': 'Saved but ML failed', 'error': str(e)}


# # @app.post("/api/shipments")
# # async def create_shipment_endpoint(req: NewShipmentRequest):
# #     """Add a new shipment — persists to DB."""
# #     new_ship = {
# #         'id': req.id,
# #         'name': req.name,
# #         'origin': req.origin,
# #         'destination': req.destination,
# #         'distance_km': req.distance_km,
# #         'product_type': req.product_type,
# #         'vehicle_type': req.vehicle_type,
# #         'qty_kg': req.qty_kg,
# #         'value_per_kg': req.value_per_kg
# #     }
# #     if not any(s['id'] == req.id for s in DEMO_SHIPMENTS):
# #         DEMO_SHIPMENTS.append(new_ship)
# #     save_shipment_to_db(new_ship)
# #     insert_reading(req.id, req.features.get('avg_temp_c', 5.0), req.features.get('humidity_percent', 60.0))
# #     sim_state[req.id] = req.features
# #     return {"status": "success"}

# # @app.delete("/api/shipments/{shipment_id}")
# # async def delete_shipment_endpoint(shipment_id: str):
# #     """Remove a shipment from memory and DB."""
# #     global DEMO_SHIPMENTS
# #     DEMO_SHIPMENTS = [s for s in DEMO_SHIPMENTS if s['id'] != shipment_id]
# #     delete_shipment_from_db(shipment_id)
# #     sim_state.pop(shipment_id, None)
# #     return {"status": "deleted", "id": shipment_id}

# # @app.get("/api/shipments")
# # async def get_shipments_endpoint():
# #     """Get all shipments with predictions"""
# #     result = []
# #     for i, ship in enumerate(DEMO_SHIPMENTS):
# #         sid = ship['id']
# #         try:
# #             state = evolve_state(sid)
# #             pred = predict(state)
# #             actions = get_actions(pred, ship.get('distance_km', 500))
# #             readings = get_readings(sid, limit=50)

# #             result.append({
# #                 **ship,
# #                 'priority_rank': i + 1,
# #                 'quality_remaining': pred['quality_remaining'],
# #                 'risk_level': pred['risk_level'],
# #                 'risk_index': pred['risk_index'],
# #                 'hours_to_spoilage': pred['hours_to_spoilage'],
# #                 'recommended_action': pred['recommended_action'],
# #                 'risk_probabilities': pred.get('risk_probabilities', {}),
# #                 'actions': actions,
# #                 'readings': readings,
# #                 'current_state': state,
# #                 'features': {
# #                     'avg_temp_c':               state.get('avg_temp_c', 5.0),
# #                     'humidity_percent':          state.get('humidity_percent', 60.0),
# #                     'nh3_ppm':                   state.get('nh3_ppm', 2.0),
# #                     'co2_ppm':                   state.get('co2_ppm', 400.0),
# #                     'h2s_ppm':                   state.get('h2s_ppm', 0.2),
# #                     'ethylene_ppm':              state.get('ethylene_ppm', 5.0),
# #                     'transport_duration_hr':     state.get('transport_duration_hr', 0.0),
# #                     'temp_deviation_degree_hr':  round(
# #                         max(0.0, state.get('avg_temp_c', 5.0) - 4.0) * state.get('transport_duration_hr', 1.0) / 10.0, 1
# #                     ),
# #                     'cumulative_damage_index':   round(
# #                         max(0.0, (state.get('avg_temp_c', 5.0) - 4.0) * 0.005 + state.get('nh3_ppm', 2.0) * 0.01), 3
# #                     ),
# #                 },
# #                 'is_live': sensor_last_update.get(sid) is not None and
# #                            (datetime.now() - sensor_last_update[sid]).total_seconds() < SENSOR_FRESHNESS_SECS,
# #             })
# #         except Exception as e:
# #             print(f"[WARN] Skipping shipment {sid} due to error: {e}")

# #     ranked = prioritize_shipments([{
# #         'id': r['id'], 'name': r['name'], 'risk_index': r['risk_index'],
# #         'quality_remaining': r['quality_remaining'], 'hours_to_spoilage': r['hours_to_spoilage'],
# #         'distance_km': r['distance_km'],
# #     } for r in result])

# #     rank_map = {r['id']: i + 1 for i, r in enumerate(ranked)}
# #     for r in result:
# #         r['priority_rank'] = rank_map[r['id']]

# #     return result


# # @app.get("/api/shipment/{sid}/history")
# # async def get_history(sid: str):
# #     return get_readings(sid, limit=100)


# # @app.post("/api/simulate/spike/{sid}")
# # async def simulate_spike(sid: str):
# #     """Simulate temperature spike for testing"""
# #     if sid in sim_state:
# #         sim_state[sid]['avg_temp_c'] += 7.0
# #         sim_state[sid]['nh3_ppm'] += 3.0
# #         return {'status': 'spike injected', 'shipment': sid}
# #     return {'status': 'error', 'message': 'Shipment not found'}


# # @app.get("/api/status")
# # async def status():
# #     return {
# #         'status': 'running',
# #         'timestamp': datetime.now().isoformat(),
# #         'shipments': len(DEMO_SHIPMENTS),
# #         'models': 'loaded',
# #     }

# # # ══════════════════════════════════════════════════════════════
# # # ROUTE OPTIMIZATION ENDPOINTS
# # # ══════════════════════════════════════════════════════════════

# # @app.post("/api/route/optimize")
# # async def optimize_route(request: RouteRequest):
# #     """Calculate optimized route"""
# #     distance_km = request.distance_km or 500
# #     speed_map = {'reefer_truck': 65, 'insulated_van': 55, 'open_truck': 70}
# #     speed = speed_map.get(request.vehicle_type, 60)
# #     estimated_hours = round(distance_km / speed, 1)
    
# #     fuel_consumption_per_km = {'reefer_truck': 0.35, 'insulated_van': 0.28, 'open_truck': 0.40}.get(request.vehicle_type, 0.35)
# #     fuel_liters = round(distance_km * fuel_consumption_per_km, 2)
# #     co2_kg = round(fuel_liters * 2.68, 2)
    
# #     return {
# #         "status": "success",
# #         "data": {
# #             "origin": request.origin,
# #             "destination": request.destination,
# #             "distance_km": distance_km,
# #             "estimated_hours": estimated_hours,
# #             "vehicle_type": request.vehicle_type,
# #             "fuel_liters": fuel_liters,
# #             "co2_emission_kg": co2_kg,
# #         }
# #     }


# # @app.post("/api/v1/map/emission")
# # async def calculate_emission(request: EmissionRequest):
# #     """Calculate CO2 emissions"""
# #     emission_factors = {'reefer_truck': 0.95, 'insulated_van': 0.75, 'open_truck': 1.05}
# #     emission_factor = emission_factors.get(request.vehicle_type, 0.85)
# #     total_emission = round(request.distance_km * emission_factor, 2)
    
# #     return {
# #         "status": "success",
# #         "data": {
# #             "emission": total_emission,
# #             "distance_km": request.distance_km,
# #             "vehicle_type": request.vehicle_type,
# #             "emission_factor": emission_factor
# #         }
# #     }


# # @app.get("/api/v1/map/emission")
# # async def get_emission_info():
# #     return {"status": "success", "data": {"emission": 0, "route": [], "message": "Use POST method"}}


# # @app.get("/api/route/cities")
# # async def get_cities():
# #     cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune',
# #               'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore']
# #     return {"status": "success", "data": cities}


# # @app.post("/api/route/priority")
# # async def get_priority_routes(shipment_ids: list):
# #     """Get optimized delivery sequence"""
# #     all_shipments = []
# #     for ship in DEMO_SHIPMENTS:
# #         if ship['id'] not in shipment_ids:
# #             continue
# #         state = sim_state.get(ship['id'], {})
# #         pred = predict(state)
# #         all_shipments.append({
# #             "id": ship['id'], "name": ship['name'], "origin": ship['origin'],
# #             "destination": ship['destination'], "distance_km": ship['distance_km'],
# #             "risk_index": pred['risk_index'], "hours_to_spoilage": pred['hours_to_spoilage'],
# #             "quality_remaining": pred['quality_remaining']
# #         })
    
# #     sorted_shipments = sorted(all_shipments, key=lambda x: (x['risk_index'], -x['hours_to_spoilage']), reverse=True)
    
# #     return {
# #         "status": "success",
# #         "data": {
# #             "priority_sequence": sorted_shipments,
# #             "total_distance": sum(s['distance_km'] for s in sorted_shipments),
# #             "critical_count": sum(1 for s in sorted_shipments if s['risk_index'] >= 3)
# #         }
# #     }

# # # ══════════════════════════════════════════════════════════════
# # # START SERVER
# # # ══════════════════════════════════════════════════════════════

# # if __name__ == '__main__':
# #     print("=" * 55)
# #     print("  IntelliCold Backend Starting...")
# #     print("=" * 55)
# #     init_db()
# #     print("  ✅ Database initialised")
# #     print("  ✅ ML models loaded")
# #     print("  ✅ API running at http://localhost:5000")
# #     print("=" * 55)
    
# #     uvicorn.run(app, host="0.0.0.0", port=5000)

# """
# IntelliCold — Complete FastAPI Backend
# Run: python app.py
# API runs on http://localhost:5000

# ADDED: POST /api/location  — receives GPS from driver phone (track.html)
#        GET  /api/location/{id} — returns latest GPS for a shipment
#        GET  /api/shipments now includes current_location field
# """

# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import sqlite3, os, sys, random, csv
# from datetime import datetime
# import uvicorn
# from typing import Optional
# from pydantic import BaseModel

# sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ml_model'))
# from ml_model.predict import predict
# from ml_model.decision_engine import get_actions, prioritize_shipments

# app = FastAPI(title="IntelliCold API", version="1.0.0")
# app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
#                    allow_methods=["*"], allow_headers=["*"])

# DB_PATH       = os.path.join(os.path.dirname(__file__), 'sensor_data.db')
# TEST_LOG_PATH = os.path.join(os.path.dirname(__file__), 'banana_test_proof.csv')

# TEST_CSV_HEADERS = [
#     'timestamp','shipment_id','temperature_c','humidity_pct','co2_ppm','nh3_ppm',
#     'h2s_ppm','ethylene_ppm','risk_index','risk_level','quality_remaining_pct',
#     'hours_to_spoilage','recommended_action','cooling_pwm','cooling_mode'
# ]

# def log_test_proof(sid, temp, hum, co2, nh3, h2s, eth, prediction, pwm_value, mode):
#     file_exists = os.path.isfile(TEST_LOG_PATH)
#     with open(TEST_LOG_PATH, 'a', newline='') as f:
#         w = csv.writer(f)
#         if not file_exists:
#             w.writerow(TEST_CSV_HEADERS)
#         w.writerow([datetime.now().isoformat(), sid, temp, hum, co2, nh3, h2s, eth,
#                     prediction['risk_index'], prediction['risk_level'],
#                     prediction['quality_remaining'], prediction['hours_to_spoilage'],
#                     prediction.get('recommended_action',''), pwm_value, mode])

# # ══════════════════════════════════════════════════════════════
# # PYDANTIC MODELS
# # ══════════════════════════════════════════════════════════════

# class PredictionRequest(BaseModel):
#     avg_temp_c: float
#     humidity_percent: float
#     transport_duration_hr: float
#     product_type: str
#     ethylene_ppm: Optional[float] = 5.0
#     co2_ppm: Optional[float] = 500.0
#     nh3_ppm: Optional[float] = 2.0
#     h2s_ppm: Optional[float] = 0.2

# class SensorUpdateRequest(BaseModel):
#     temperature: float
#     humidity: float
#     ethylene: Optional[float] = 5.0
#     co2: Optional[float] = 500.0
#     nh3: Optional[float] = 2.0
#     h2s: Optional[float] = 0.2

# class RouteRequest(BaseModel):
#     origin: str
#     destination: str
#     shipment_id: Optional[str] = None
#     vehicle_type: Optional[str] = "reefer_truck"
#     distance_km: Optional[float] = 0

# class EmissionRequest(BaseModel):
#     distance_km: float
#     vehicle_type: str = "reefer_truck"

# class NewShipmentRequest(BaseModel):
#     id: str
#     name: str
#     origin: str
#     destination: str
#     distance_km: float
#     product_type: str
#     vehicle_type: str
#     qty_kg: float
#     value_per_kg: float
#     features: dict

# # ── GPS model (NEW) ───────────────────────────────────────────
# class LocationUpdate(BaseModel):
#     shipment_id: str
#     lat: float
#     lng: float
#     accuracy: Optional[float] = None

# # ══════════════════════════════════════════════════════════════
# # DATABASE
# # ══════════════════════════════════════════════════════════════

# def init_db():
#     conn = sqlite3.connect(DB_PATH)
#     c = conn.cursor()

#     c.execute('''CREATE TABLE IF NOT EXISTS sensor_readings (
#         id INTEGER PRIMARY KEY AUTOINCREMENT, shipment_id TEXT NOT NULL,
#         timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
#         temperature REAL, humidity REAL,
#         co2_ppm REAL DEFAULT 0, nh3_ppm REAL DEFAULT 0,
#         h2s_ppm REAL DEFAULT 0, ethylene_ppm REAL DEFAULT 0)''')

#     existing = [r[1] for r in c.execute("PRAGMA table_info(sensor_readings)").fetchall()]
#     for col, val in [('co2_ppm',0),('nh3_ppm',0),('h2s_ppm',0),('ethylene_ppm',0)]:
#         if col not in existing:
#             c.execute(f'ALTER TABLE sensor_readings ADD COLUMN {col} REAL DEFAULT {val}')

#     c.execute('''CREATE TABLE IF NOT EXISTS shipments (
#         id TEXT PRIMARY KEY, name TEXT, origin TEXT, destination TEXT,
#         distance_km REAL, product_type TEXT,
#         vehicle_type TEXT DEFAULT "reefer_truck",
#         qty_kg REAL DEFAULT 500, value_per_kg REAL DEFAULT 200,
#         started_at DATETIME DEFAULT CURRENT_TIMESTAMP)''')

#     scols = [r[1] for r in c.execute("PRAGMA table_info(shipments)").fetchall()]
#     for col, dtype, default in [('vehicle_type','TEXT',"'reefer_truck'"),('qty_kg','REAL','500'),('value_per_kg','REAL','200')]:
#         if col not in scols:
#             c.execute(f'ALTER TABLE shipments ADD COLUMN {col} {dtype} DEFAULT {default}')

#     # GPS table (NEW)
#     c.execute('''CREATE TABLE IF NOT EXISTS gps_location (
#         shipment_id TEXT PRIMARY KEY,
#         lat REAL, lng REAL, accuracy REAL,
#         updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)''')

#     conn.commit()
#     conn.close()

# def insert_reading(shipment_id, temperature, humidity,
#                    co2_ppm=0.0, nh3_ppm=0.0, h2s_ppm=0.0, ethylene_ppm=0.0):
#     conn = sqlite3.connect(DB_PATH)
#     conn.execute('''INSERT INTO sensor_readings
#         (shipment_id,temperature,humidity,co2_ppm,nh3_ppm,h2s_ppm,ethylene_ppm)
#         VALUES (?,?,?,?,?,?,?)''',
#         (shipment_id,temperature,humidity,co2_ppm,nh3_ppm,h2s_ppm,ethylene_ppm))
#     conn.commit(); conn.close()

# def get_readings(shipment_id, limit=50):
#     conn = sqlite3.connect(DB_PATH)
#     rows = conn.execute('''SELECT timestamp,temperature,humidity,co2_ppm,nh3_ppm,h2s_ppm,ethylene_ppm
#         FROM sensor_readings WHERE shipment_id=? ORDER BY timestamp DESC LIMIT ?''',
#         (shipment_id, limit)).fetchall()
#     conn.close()
#     return [{'timestamp':r[0],'temperature':r[1],'humidity':r[2],
#              'co2_ppm':r[3] or 0,'nh3_ppm':r[4] or 0,'h2s_ppm':r[5] or 0,'ethylene_ppm':r[6] or 0} for r in rows]

# # GPS helpers (NEW)
# def save_gps(shipment_id, lat, lng, accuracy=None):
#     conn = sqlite3.connect(DB_PATH)
#     conn.execute('''INSERT OR REPLACE INTO gps_location (shipment_id,lat,lng,accuracy,updated_at)
#         VALUES (?,?,?,?,?)''', (shipment_id, lat, lng, accuracy, datetime.now().isoformat()))
#     conn.commit(); conn.close()

# def load_gps(shipment_id):
#     conn = sqlite3.connect(DB_PATH)
#     row = conn.execute('SELECT lat,lng,accuracy,updated_at FROM gps_location WHERE shipment_id=?',
#                        (shipment_id,)).fetchone()
#     conn.close()
#     return {'lat':row[0],'lng':row[1],'accuracy':row[2],'updated_at':row[3]} if row else None

# def load_all_gps():
#     conn = sqlite3.connect(DB_PATH)
#     rows = conn.execute('SELECT shipment_id,lat,lng,accuracy,updated_at FROM gps_location').fetchall()
#     conn.close()
#     return {r[0]:{'lat':r[1],'lng':r[2],'accuracy':r[3],'updated_at':r[4]} for r in rows}

# def save_shipment_to_db(ship):
#     conn = sqlite3.connect(DB_PATH)
#     conn.execute('''INSERT OR REPLACE INTO shipments
#         (id,name,origin,destination,distance_km,product_type,vehicle_type,qty_kg,value_per_kg)
#         VALUES (?,?,?,?,?,?,?,?,?)''',
#         (ship['id'],ship.get('name',''),ship.get('origin',''),ship.get('destination',''),
#          ship.get('distance_km',500),ship.get('product_type','milk'),
#          ship.get('vehicle_type','reefer_truck'),ship.get('qty_kg',500),ship.get('value_per_kg',200)))
#     conn.commit(); conn.close()

# def load_shipments_from_db():
#     conn = sqlite3.connect(DB_PATH)
#     rows = conn.execute('''SELECT id,name,origin,destination,distance_km,product_type,
#         vehicle_type,qty_kg,value_per_kg FROM shipments ORDER BY started_at''').fetchall()
#     conn.close()
#     return [{'id':r[0],'name':r[1],'origin':r[2],'destination':r[3],'distance_km':r[4] or 500,
#              'product_type':r[5] or 'milk','vehicle_type':r[6] or 'reefer_truck',
#              'qty_kg':r[7] or 500,'value_per_kg':r[8] or 200} for r in rows]

# def delete_shipment_from_db(sid):
#     conn = sqlite3.connect(DB_PATH)
#     conn.execute('DELETE FROM shipments WHERE id=?', (sid,))
#     conn.commit(); conn.close()

# # ══════════════════════════════════════════════════════════════
# # SHIPMENT STATE
# # ══════════════════════════════════════════════════════════════

# _DEFAULT_SHIPMENTS = [
#     {'id':'S001','name':'Vaccine Batch A','origin':'Mumbai','destination':'Delhi',
#      'distance_km':1400,'product_type':'vaccines','vehicle_type':'reefer_truck','qty_kg':500,'value_per_kg':200},
#     {'id':'S002','name':'Dairy Cargo B','origin':'Pune','destination':'Nashik',
#      'distance_km':210,'product_type':'milk','vehicle_type':'insulated_van','qty_kg':500,'value_per_kg':200},
#     {'id':'S003','name':'Meat Shipment C','origin':'Surat','destination':'Chennai',
#      'distance_km':1460,'product_type':'meat','vehicle_type':'reefer_truck','qty_kg':500,'value_per_kg':200},
# ]

# def _init_shipments():
#     init_db()
#     loaded = load_shipments_from_db()
#     if not loaded:
#         for s in _DEFAULT_SHIPMENTS:
#             save_shipment_to_db(s)
#         loaded = list(_DEFAULT_SHIPMENTS)
#     return loaded

# DEMO_SHIPMENTS = _init_shipments()

# sim_state = {
#     'S001':{'avg_temp_c':3.5,'humidity_percent':60,'transport_duration_hr':4,
#             'product_type':'vaccines','ethylene_ppm':0.5,'co2_ppm':400,'nh3_ppm':1.0,'h2s_ppm':0.05},
#     'S002':{'avg_temp_c':7.0,'humidity_percent':78,'transport_duration_hr':18,
#             'product_type':'milk','ethylene_ppm':5.0,'co2_ppm':550,'nh3_ppm':4.0,'h2s_ppm':0.4},
#     'S003':{'avg_temp_c':10.5,'humidity_percent':85,'transport_duration_hr':36,
#             'product_type':'meat','ethylene_ppm':0.0,'co2_ppm':700,'nh3_ppm':8.0,'h2s_ppm':1.2},
# }

# sensor_last_update    = {}
# SENSOR_FRESHNESS_SECS = 120

# DEFAULT_SIM_STATE = {
#     'avg_temp_c':5.0,'humidity_percent':65.0,'transport_duration_hr':0.0,
#     'product_type':'milk','ethylene_ppm':2.0,'co2_ppm':420.0,'nh3_ppm':1.5,'h2s_ppm':0.1,
# }

# def evolve_state(sid):
#     if sid not in sim_state:
#         sim_state[sid] = dict(DEFAULT_SIM_STATE)
#         ship_match = next((s for s in DEMO_SHIPMENTS if s['id'] == sid), None)
#         if ship_match:
#             sim_state[sid]['product_type'] = ship_match.get('product_type','milk')
#     s = sim_state[sid]
#     try:
#         conn = sqlite3.connect(DB_PATH)
#         row  = conn.execute('SELECT started_at FROM shipments WHERE id=?', (sid,)).fetchone()
#         conn.close()
#         if row and row[0]:
#             started = datetime.fromisoformat(row[0])
#             s['transport_duration_hr'] = round(max(0.0,(datetime.now()-started).total_seconds()/3600.0),2)
#     except Exception:
#         pass
#     last = sensor_last_update.get(sid)
#     if last and (datetime.now()-last).total_seconds() < SENSOR_FRESHNESS_SECS:
#         return s
#     s['avg_temp_c']       = round(s['avg_temp_c'] + random.uniform(-0.1, 0.25), 2)
#     s['humidity_percent'] = round(min(99, max(40, s['humidity_percent'] + random.uniform(-0.5, 0.5))), 1)
#     s['nh3_ppm']          = round(max(0, s['nh3_ppm'] + random.uniform(-0.05, 0.1)), 2)
#     return s

# # ══════════════════════════════════════════════════════════════
# # GPS ENDPOINTS  (NEW)
# # ══════════════════════════════════════════════════════════════

# @app.post("/api/location")
# async def update_location(data: LocationUpdate):
#     """Called by track.html on driver's phone every 5 seconds."""
#     if not any(s['id'] == data.shipment_id for s in DEMO_SHIPMENTS):
#         raise HTTPException(status_code=404, detail=f"Shipment {data.shipment_id} not found")
#     save_gps(data.shipment_id, data.lat, data.lng, data.accuracy)
#     print(f"[GPS] {data.shipment_id}: lat={data.lat:.5f} lng={data.lng:.5f} acc=±{data.accuracy}m")
#     return {"status":"ok","shipment_id":data.shipment_id,
#             "lat":data.lat,"lng":data.lng,"timestamp":datetime.now().isoformat()}

# @app.get("/api/location/{shipment_id}")
# async def get_location(shipment_id: str):
#     """Get latest GPS for a specific shipment."""
#     gps = load_gps(shipment_id)
#     return {"shipment_id":shipment_id,"location":gps}

# # ══════════════════════════════════════════════════════════════
# # ALL EXISTING ENDPOINTS (unchanged)
# # ══════════════════════════════════════════════════════════════

# @app.post("/api/predict")
# async def get_prediction_endpoint(request: PredictionRequest):
#     try:
#         prediction = predict(request.model_dump())
#         return {'success':True,'prediction':prediction,'timestamp':datetime.now().isoformat()}
#     except Exception as e:
#         import traceback; traceback.print_exc()
#         raise HTTPException(status_code=500, detail=str(e))

# @app.get("/api/shipments/{shipment_id}/predict")
# async def predict_shipment_endpoint(shipment_id: str):
#     try:
#         if shipment_id not in sim_state:
#             raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
#         state = sim_state[shipment_id]
#         prediction = predict(state)
#         shipment = next((s for s in DEMO_SHIPMENTS if s['id'] == shipment_id), None)
#         return {'success':True,'shipment_id':shipment_id,'shipment_info':shipment,
#                 'prediction':prediction,'current_state':state,'timestamp':datetime.now().isoformat()}
#     except HTTPException: raise
#     except Exception as e:
#         import traceback; traceback.print_exc()
#         raise HTTPException(status_code=500, detail=str(e))

# @app.post("/api/shipments/{shipment_id}/monitor")
# async def monitor_shipment_endpoint(shipment_id: str, sensor_data: SensorUpdateRequest):
#     try:
#         if shipment_id not in sim_state:
#             raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
#         sim_state[shipment_id].update({
#             'avg_temp_c':sensor_data.temperature,'humidity_percent':sensor_data.humidity,
#             'ethylene_ppm':sensor_data.ethylene,'co2_ppm':sensor_data.co2,
#             'nh3_ppm':sensor_data.nh3,'h2s_ppm':sensor_data.h2s,
#         })
#         insert_reading(shipment_id, sensor_data.temperature, sensor_data.humidity)
#         prediction = predict(sim_state[shipment_id])
#         alert = prediction['risk_index'] >= 2
#         if alert: print(f"⚠️  ALERT for {shipment_id}: {prediction['recommended_action']}")
#         return {'success':True,'shipment_id':shipment_id,'prediction':prediction,
#                 'alert_triggered':alert,'sensor_data':sensor_data.model_dump(),
#                 'timestamp':datetime.now().isoformat()}
#     except HTTPException: raise
#     except Exception as e:
#         import traceback; traceback.print_exc()
#         raise HTTPException(status_code=500, detail=str(e))

# @app.get("/api/history/{shipment_id}")
# async def get_history_endpoint(shipment_id: str, limit: int = 200):
#     return {"shipment_id":shipment_id,"count":0,"readings":get_readings(shipment_id,limit=limit)}

# @app.get("/api/health")
# async def health_check_endpoint():
#     try:
#         predict({'avg_temp_c':5.0,'humidity_percent':70.0,'transport_duration_hr':1.0,'product_type':'milk'})
#         return {'status':'healthy','ml_models':'loaded',
#                 'shipments_count':len(DEMO_SHIPMENTS),'timestamp':datetime.now().isoformat()}
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))

# @app.post("/api/sensor")
#async def receive_sensor(data: dict):
#    device_id = data.get("device_id")
#
#    if not device_id:
#       raise HTTPException(status_code=400, detail="device_id required")
#
#   sid = device_assignments.get(device_id)
#
#    if not sid:
#        raise HTTPException(status_code=409, detail="Device is not assigned to a shipment")

# @app.post("/api/shipments")
# async def create_shipment_endpoint(req: NewShipmentRequest):
#     new_ship = {'id':req.id,'name':req.name,'origin':req.origin,'destination':req.destination,
#                 'distance_km':req.distance_km,'product_type':req.product_type,
#                 'vehicle_type':req.vehicle_type,'qty_kg':req.qty_kg,'value_per_kg':req.value_per_kg}
#     if not any(s['id'] == req.id for s in DEMO_SHIPMENTS):
#         DEMO_SHIPMENTS.append(new_ship)
#     save_shipment_to_db(new_ship)
#     insert_reading(req.id, req.features.get('avg_temp_c',5.0), req.features.get('humidity_percent',60.0))
#     sim_state[req.id] = req.features
#     return {"status":"success"}

# @app.delete("/api/shipments/{shipment_id}")
# async def delete_shipment_endpoint(shipment_id: str):
#     global DEMO_SHIPMENTS
#     DEMO_SHIPMENTS = [s for s in DEMO_SHIPMENTS if s['id'] != shipment_id]
#     delete_shipment_from_db(shipment_id)
#     sim_state.pop(shipment_id, None)
#     return {"status":"deleted","id":shipment_id}

# @app.get("/api/shipments")
# async def get_shipments_endpoint():
#     """Get all shipments with predictions + live GPS location"""
#     all_gps = load_all_gps()
#     result  = []
#     for i, ship in enumerate(DEMO_SHIPMENTS):
#         sid = ship['id']
#         try:
#             state    = evolve_state(sid)
#             pred     = predict(state)
#             actions  = get_actions(pred, ship.get('distance_km',500))
#             readings = get_readings(sid, limit=50)

#             # GPS age calculation
#             gps_data    = all_gps.get(sid)
#             gps_age_sec = None
#             if gps_data and gps_data.get('updated_at'):
#                 try:
#                     updated     = datetime.fromisoformat(gps_data['updated_at'])
#                     gps_age_sec = (datetime.now() - updated).total_seconds()
#                 except Exception:
#                     pass

#             result.append({
#                 **ship,
#                 'priority_rank':      i + 1,
#                 'quality_remaining':  pred['quality_remaining'],
#                 'risk_level':         pred['risk_level'],
#                 'risk_index':         pred['risk_index'],
#                 'hours_to_spoilage':  pred['hours_to_spoilage'],
#                 'recommended_action': pred['recommended_action'],
#                 'risk_probabilities': pred.get('risk_probabilities',{}),
#                 'actions':    actions,
#                 'readings':   readings,
#                 'current_state': state,
#                 'features': {
#                     'avg_temp_c':              state.get('avg_temp_c',5.0),
#                     'humidity_percent':        state.get('humidity_percent',60.0),
#                     'nh3_ppm':                 state.get('nh3_ppm',2.0),
#                     'co2_ppm':                 state.get('co2_ppm',400.0),
#                     'h2s_ppm':                 state.get('h2s_ppm',0.2),
#                     'ethylene_ppm':            state.get('ethylene_ppm',5.0),
#                     'transport_duration_hr':   state.get('transport_duration_hr',0.0),
#                     'temp_deviation_degree_hr': round(
#                         max(0.0,state.get('avg_temp_c',5.0)-4.0)*state.get('transport_duration_hr',1.0)/10.0,1),
#                     'cumulative_damage_index': round(
#                         max(0.0,(state.get('avg_temp_c',5.0)-4.0)*0.005+state.get('nh3_ppm',2.0)*0.01),3),
#                 },
#                 'is_live': sensor_last_update.get(sid) is not None and
#                            (datetime.now()-sensor_last_update[sid]).total_seconds() < SENSOR_FRESHNESS_SECS,
#                 # GPS location (NEW)
#                 'current_location': {
#                     'lat':       gps_data['lat'],
#                     'lng':       gps_data['lng'],
#                     'accuracy':  gps_data['accuracy'],
#                     'age_seconds': round(gps_age_sec,0) if gps_age_sec is not None else None,
#                     'is_live':   gps_age_sec is not None and gps_age_sec < 30,
#                 } if gps_data else None,
#             })
#         except Exception as e:
#             print(f"[WARN] Skipping shipment {sid}: {e}")

#     ranked   = prioritize_shipments([{'id':r['id'],'name':r['name'],'risk_index':r['risk_index'],
#         'quality_remaining':r['quality_remaining'],'hours_to_spoilage':r['hours_to_spoilage'],
#         'distance_km':r['distance_km']} for r in result])
#     rank_map = {r['id']:i+1 for i,r in enumerate(ranked)}
#     for r in result:
#         r['priority_rank'] = rank_map[r['id']]
#     return result

# @app.get("/api/shipment/{sid}/history")
# async def get_history(sid: str):
#     return get_readings(sid, limit=100)

# @app.post("/api/simulate/spike/{sid}")
# async def simulate_spike(sid: str):
#     if sid in sim_state:
#         sim_state[sid]['avg_temp_c'] += 7.0
#         sim_state[sid]['nh3_ppm']    += 3.0
#         return {'status':'spike injected','shipment':sid}
#     return {'status':'error','message':'Shipment not found'}

# @app.get("/api/status")
# async def status():
#     return {'status':'running','timestamp':datetime.now().isoformat(),
#             'shipments':len(DEMO_SHIPMENTS),'models':'loaded'}

# @app.post("/api/route/optimize")
# async def optimize_route(request: RouteRequest):
#     d = request.distance_km or 500
#     speed = {'reefer_truck':65,'insulated_van':55,'open_truck':70}.get(request.vehicle_type,60)
#     fuel  = {'reefer_truck':0.35,'insulated_van':0.28,'open_truck':0.40}.get(request.vehicle_type,0.35)
#     return {"status":"success","data":{"origin":request.origin,"destination":request.destination,
#         "distance_km":d,"estimated_hours":round(d/speed,1),"vehicle_type":request.vehicle_type,
#         "fuel_liters":round(d*fuel,2),"co2_emission_kg":round(d*fuel*2.68,2)}}

# @app.post("/api/v1/map/emission")
# async def calculate_emission(request: EmissionRequest):
#     factor = {'reefer_truck':0.95,'insulated_van':0.75,'open_truck':1.05}.get(request.vehicle_type,0.85)
#     return {"status":"success","data":{"emission":round(request.distance_km*factor,2),
#         "distance_km":request.distance_km,"vehicle_type":request.vehicle_type,"emission_factor":factor}}

# @app.get("/api/v1/map/emission")
# async def get_emission_info():
#     return {"status":"success","data":{"emission":0,"route":[],"message":"Use POST method"}}

# @app.get("/api/route/cities")
# async def get_cities():
#     return {"status":"success","data":['Mumbai','Delhi','Bangalore','Hyderabad','Chennai',
#         'Kolkata','Pune','Ahmedabad','Jaipur','Surat','Lucknow','Kanpur','Nagpur','Indore']}

# @app.post("/api/route/priority")
# async def get_priority_routes(shipment_ids: list):
#     all_s = []
#     for ship in DEMO_SHIPMENTS:
#         if ship['id'] not in shipment_ids: continue
#         pred = predict(sim_state.get(ship['id'],{}))
#         all_s.append({"id":ship['id'],"name":ship['name'],"origin":ship['origin'],
#             "destination":ship['destination'],"distance_km":ship['distance_km'],
#             "risk_index":pred['risk_index'],"hours_to_spoilage":pred['hours_to_spoilage'],
#             "quality_remaining":pred['quality_remaining']})
#     sorted_s = sorted(all_s, key=lambda x:(x['risk_index'],-x['hours_to_spoilage']), reverse=True)
#     return {"status":"success","data":{"priority_sequence":sorted_s,
#         "total_distance":sum(s['distance_km'] for s in sorted_s),
#         "critical_count":sum(1 for s in sorted_s if s['risk_index']>=3)}}

# if __name__ == '__main__':
#     print("="*55)
#     print("  IntelliCold Backend Starting...")
#     print("="*55)
#     init_db()
#     print("  ✅ Database initialised")
#     print("  ✅ GPS location table ready")
#     print("  ✅ ML models loaded")
#     print("  ✅ API running at http://0.0.0.0:5000")
#     print("="*55)
#     uvicorn.run(app, host="0.0.0.0", port=5000)

"""
IntelliCold — Complete FastAPI Backend
Run: python app.py
API runs on http://localhost:5000

FIXES:
1. Shipments disappearing — ID generation fixed, DB persistence fixed
2. "invalid literal for int()" — get_actions() result handled correctly
3. Skipping all shipments — try/except now shows actual error, continues gracefully
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import sqlite3, os, sys, random, csv, uuid
from datetime import datetime
import uvicorn
import httpx
from typing import Optional
from pydantic import BaseModel

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ml_model'))
from ml_model.predict import predict
from ml_model.decision_engine import get_actions, prioritize_shipments

app = FastAPI(title="IntelliCold API", version="2.0.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

class RouteRequest(BaseModel):
    coordinates: list[list[float]]


@app.post("/api/route")
async def get_road_route(route: RouteRequest):
    api_key = os.getenv("ORS_API_KEY")

    if not api_key:
        raise HTTPException(status_code=500, detail="ORS API key not configured")

    url = "https://api.heigit.org/openrouteservice/v2/directions/driving-hgv/geojson"

    headers = {
        "Authorization": api_key,
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                url,
                json={"coordinates": route.coordinates},
                headers=headers
            )

        response.raise_for_status()
        return response.json()

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail=e.response.text
        )
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=str(e))
    
    
class FacilitySearchRequest(BaseModel):
    coordinates: list[list[float]]


@app.post("/api/facilities/along-route")
async def find_route_facilities(request: FacilitySearchRequest):
    coords = request.coordinates

    if len(coords) < 2:
        raise HTTPException(status_code=400, detail="At least two route coordinates required")

    # Coordinates arrive as [longitude, latitude]
    lons = [point[0] for point in coords]
    lats = [point[1] for point in coords]

    south = min(lats) - 0.05
    north = max(lats) + 0.05
    west = min(lons) - 0.05
    east = max(lons) + 0.05

    query = f"""
    [out:json][timeout:45];
    (
      nwr["warehouse"="cold_storage"]({south},{west},{north},{east});
      nwr["industrial"="cold_storage"]({south},{west},{north},{east});
      nwr["building"="warehouse"]({south},{west},{north},{east});
      nwr["industrial"="warehouse"]({south},{west},{north},{east});
    );
    out center tags;
    """

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                "https://overpass-api.de/api/interpreter",
                data={"data": query}
            )

        response.raise_for_status()
        data = response.json()

        facilities = []

        for item in data.get("elements", []):
            tags = item.get("tags", {})

            lat = item.get("lat") or item.get("center", {}).get("lat")
            lon = item.get("lon") or item.get("center", {}).get("lon")

            if lat is None or lon is None:
                continue

            is_cold_storage = (
                tags.get("warehouse") == "cold_storage"
                or tags.get("industrial") == "cold_storage"
            )

            facilities.append({
                "id": f"{item['type']}_{item['id']}",
                "name": tags.get("name", "Unnamed facility"),
                "latitude": lat,
                "longitude": lon,
                "type": "cold_storage" if is_cold_storage else "warehouse_candidate",
                "verified_tag": is_cold_storage,
                "address": tags.get("addr:full", "")
            })

        return {
            "status": "success",
            "count": len(facilities),
            "facilities": facilities
        }

    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=502, detail=e.response.text)
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=str(e))
    
    
DB_PATH       = os.path.join(os.path.dirname(__file__), 'sensor_data.db')
TEST_LOG_PATH_BANANA = os.path.join(os.path.dirname(__file__), 'banana_test_proof.csv')
TEST_LOG_PATH_GRAPES = os.path.join(os.path.dirname(__file__), 'grapes_test_proof.csv')

TEST_CSV_HEADERS = [
    'timestamp','shipment_id','temperature_c','humidity_pct','co2_ppm','nh3_ppm',
    'h2s_ppm','ethylene_ppm','risk_index','risk_level','quality_remaining_pct',
    'hours_to_spoilage','recommended_action','cooling_pwm','cooling_mode'
]

def log_test_proof(sid, temp, hum, co2, nh3, h2s, eth, prediction, pwm_value, mode):
    prod_type = sim_state.get(sid, {}).get('product_type', 'banana')
    log_path = TEST_LOG_PATH_GRAPES if prod_type == 'grapes' else TEST_LOG_PATH_BANANA
    
    file_exists = os.path.isfile(log_path)
    with open(log_path, 'a', newline='') as f:
        w = csv.writer(f)
        if not file_exists:
            w.writerow(TEST_CSV_HEADERS)
        w.writerow([datetime.now().isoformat(), sid, temp, hum, co2, nh3, h2s, eth,
                    prediction['risk_index'], prediction['risk_level'],
                    prediction['quality_remaining'], prediction['hours_to_spoilage'],
                    prediction.get('recommended_action',''), pwm_value, mode])

# ══════════════════════════════════════════════════════════════
# PYDANTIC MODELS
# ══════════════════════════════════════════════════════════════

class PredictionRequest(BaseModel):
    avg_temp_c: float
    humidity_percent: float
    transport_duration_hr: float
    product_type: str
    ethylene_ppm: Optional[float] = 5.0
    co2_ppm: Optional[float] = 500.0
    nh3_ppm: Optional[float] = 2.0
    h2s_ppm: Optional[float] = 0.2

class SensorUpdateRequest(BaseModel):
    temperature: float
    humidity: float
    ethylene: Optional[float] = 5.0
    co2: Optional[float] = 500.0
    nh3: Optional[float] = 2.0
    h2s: Optional[float] = 0.2

class RouteRequest(BaseModel):
    origin: str
    destination: str
    shipment_id: Optional[str] = None
    vehicle_type: Optional[str] = "reefer_truck"
    distance_km: Optional[float] = 0

class EmissionRequest(BaseModel):
    distance_km: float
    vehicle_type: str = "reefer_truck"

class NewShipmentRequest(BaseModel):
    id: Optional[str] = None        # optional — auto-generated if missing
    name: str
    origin: str
    destination: str
    distance_km: float
    product_type: str
    vehicle_type: str
    qty_kg: float
    value_per_kg: float
    features: Optional[dict] = None

class LocationUpdate(BaseModel):
    shipment_id: str
    lat: float
    lng: float
    accuracy: Optional[float] = None

# ══════════════════════════════════════════════════════════════
# DATABASE
# ══════════════════════════════════════════════════════════════

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    c.execute('''CREATE TABLE IF NOT EXISTS sensor_readings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shipment_id TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        temperature REAL, humidity REAL,
        co2_ppm REAL DEFAULT 0, nh3_ppm REAL DEFAULT 0,
        h2s_ppm REAL DEFAULT 0, ethylene_ppm REAL DEFAULT 0)''')

    existing = [r[1] for r in c.execute("PRAGMA table_info(sensor_readings)").fetchall()]
    for col, val in [('co2_ppm',0),('nh3_ppm',0),('h2s_ppm',0),('ethylene_ppm',0)]:
        if col not in existing:
            c.execute(f'ALTER TABLE sensor_readings ADD COLUMN {col} REAL DEFAULT {val}')

    c.execute('''CREATE TABLE IF NOT EXISTS shipments (
        id TEXT PRIMARY KEY,
        name TEXT, origin TEXT, destination TEXT,
        distance_km REAL, product_type TEXT,
        vehicle_type TEXT DEFAULT "reefer_truck",
        qty_kg REAL DEFAULT 500,
        value_per_kg REAL DEFAULT 200,
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP)''')

    scols = [r[1] for r in c.execute("PRAGMA table_info(shipments)").fetchall()]
    for col, dtype, default in [
        ('vehicle_type','TEXT',"'reefer_truck'"),
        ('qty_kg','REAL','500'),
        ('value_per_kg','REAL','200')
    ]:
        if col not in scols:
            c.execute(f'ALTER TABLE shipments ADD COLUMN {col} {dtype} DEFAULT {default}')

    c.execute('''CREATE TABLE IF NOT EXISTS gps_location (
        shipment_id TEXT PRIMARY KEY,
        lat REAL, lng REAL, accuracy REAL,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)''')

    conn.commit()
    conn.close()

def insert_reading(shipment_id, temperature, humidity,
                   co2_ppm=0.0, nh3_ppm=0.0, h2s_ppm=0.0, ethylene_ppm=0.0):
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute('''INSERT INTO sensor_readings
            (shipment_id,temperature,humidity,co2_ppm,nh3_ppm,h2s_ppm,ethylene_ppm)
            VALUES (?,?,?,?,?,?,?)''',
            (shipment_id,temperature,humidity,co2_ppm,nh3_ppm,h2s_ppm,ethylene_ppm))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[DB] insert_reading error: {e}")

def get_readings(shipment_id, limit=50):
    try:
        conn = sqlite3.connect(DB_PATH)
        rows = conn.execute('''SELECT timestamp,temperature,humidity,co2_ppm,nh3_ppm,h2s_ppm,ethylene_ppm
            FROM sensor_readings WHERE shipment_id=?
            ORDER BY timestamp DESC LIMIT ?''', (shipment_id,limit)).fetchall()
        conn.close()
        return [{'timestamp':r[0],'temperature':r[1],'humidity':r[2],
                 'co2_ppm':r[3] or 0,'nh3_ppm':r[4] or 0,
                 'h2s_ppm':r[5] or 0,'ethylene_ppm':r[6] or 0} for r in rows]
    except Exception as e:
        print(f"[DB] get_readings error: {e}")
        return []

def save_gps(shipment_id, lat, lng, accuracy=None):
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute('''INSERT OR REPLACE INTO gps_location
            (shipment_id,lat,lng,accuracy,updated_at) VALUES (?,?,?,?,?)''',
            (shipment_id,lat,lng,accuracy,datetime.now().isoformat()))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[DB] save_gps error: {e}")

def load_gps(shipment_id):
    try:
        conn = sqlite3.connect(DB_PATH)
        row = conn.execute('SELECT lat,lng,accuracy,updated_at FROM gps_location WHERE shipment_id=?',
                           (shipment_id,)).fetchone()
        conn.close()
        return {'lat':row[0],'lng':row[1],'accuracy':row[2],'updated_at':row[3]} if row else None
    except:
        return None

def load_all_gps():
    try:
        conn = sqlite3.connect(DB_PATH)
        rows = conn.execute('SELECT shipment_id,lat,lng,accuracy,updated_at FROM gps_location').fetchall()
        conn.close()
        return {r[0]:{'lat':r[1],'lng':r[2],'accuracy':r[3],'updated_at':r[4]} for r in rows}
    except:
        return {}

def save_shipment_to_db(ship):
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute('''INSERT OR REPLACE INTO shipments
            (id,name,origin,destination,distance_km,product_type,vehicle_type,qty_kg,value_per_kg)
            VALUES (?,?,?,?,?,?,?,?,?)''',
            (str(ship['id']), ship.get('name',''), ship.get('origin',''),
             ship.get('destination',''), float(ship.get('distance_km',500)),
             ship.get('product_type','milk'), ship.get('vehicle_type','reefer_truck'),
             float(ship.get('qty_kg',500)), float(ship.get('value_per_kg',200))))
        conn.commit()
        conn.close()
        print(f"  [DB] Saved shipment {ship['id']}")
    except Exception as e:
        print(f"  [DB] save_shipment_to_db error: {e}")

def load_shipments_from_db():
    try:
        conn = sqlite3.connect(DB_PATH)
        rows = conn.execute('''SELECT id,name,origin,destination,distance_km,
            product_type,vehicle_type,qty_kg,value_per_kg
            FROM shipments ORDER BY started_at''').fetchall()
        conn.close()
        return [{'id':r[0],'name':r[1],'origin':r[2],'destination':r[3],
                 'distance_km':float(r[4] or 500),'product_type':r[5] or 'milk',
                 'vehicle_type':r[6] or 'reefer_truck',
                 'qty_kg':float(r[7] or 500),'value_per_kg':float(r[8] or 200)} for r in rows]
    except Exception as e:
        print(f"[DB] load_shipments_from_db error: {e}")
        return []

def delete_shipment_from_db(sid):
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute('DELETE FROM shipments WHERE id=?', (sid,))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[DB] delete error: {e}")

# ══════════════════════════════════════════════════════════════
# SHIPMENT STATE
# ══════════════════════════════════════════════════════════════

_DEFAULT_SHIPMENTS = [
    # Perishable food only — no vaccines
    {'id':'S001','name':'Mango Cargo A','origin':'Nagpur','destination':'Delhi',
     'distance_km':1100,'product_type':'mango','vehicle_type':'reefer_truck',
     'qty_kg':800,'value_per_kg':80},
    {'id':'S002','name':'Dairy Cargo B','origin':'Pune','destination':'Nashik',
     'distance_km':210,'product_type':'milk','vehicle_type':'insulated_van',
     'qty_kg':500,'value_per_kg':60},
    {'id':'S003','name':'Meat Shipment C','origin':'Surat','destination':'Chennai',
     'distance_km':1460,'product_type':'meat','vehicle_type':'reefer_truck',
     'qty_kg':500,'value_per_kg':200},
    # Critical-risk banana shipment — severe conditions
    {'id':'S004','name':'Banana Urgent D','origin':'Mumbai','destination':'Kolkata',
     'distance_km':2060,'product_type':'banana','vehicle_type':'open_truck',
     'qty_kg':1200,'value_per_kg':40},
    # Pune-origin shipment for GPS START demo
    {'id':'S005','name':'Strawberry Pune E','origin':'Pune','destination':'Hyderabad',
     'distance_km':570,'product_type':'milk','vehicle_type':'reefer_truck',
     'qty_kg':300,'value_per_kg':150},
]

def _init_shipments():
    init_db()
    loaded = load_shipments_from_db()
    if not loaded:
        for s in _DEFAULT_SHIPMENTS:
            save_shipment_to_db(s)
        loaded = list(_DEFAULT_SHIPMENTS)
    # Seed Pune GPS for S005 so START NAVIGATION button appears for demo
    try:
        existing_gps = load_gps('S005')
        if not existing_gps:
            # Pune coordinates [18.520, 73.856]
            save_gps('S005', 18.520, 73.856, accuracy=15.0)
            print("  [GPS] Seeded Pune GPS for S005 demo shipment")
    except Exception as e:
        print(f"  [GPS] Could not seed Pune GPS: {e}")
    return loaded

DEMO_SHIPMENTS = _init_shipments()

sim_state = {
    'S001':{'avg_temp_c':6.0,'humidity_percent':72,'transport_duration_hr':10,
            'product_type':'mango','ethylene_ppm':3.0,'co2_ppm':450,'nh3_ppm':1.5,'h2s_ppm':0.1},
    'S002':{'avg_temp_c':7.0,'humidity_percent':78,'transport_duration_hr':18,
            'product_type':'milk','ethylene_ppm':5.0,'co2_ppm':550,'nh3_ppm':4.0,'h2s_ppm':0.4},
    'S003':{'avg_temp_c':10.5,'humidity_percent':85,'transport_duration_hr':36,
            'product_type':'meat','ethylene_ppm':0.0,'co2_ppm':700,'nh3_ppm':8.0,'h2s_ppm':1.2},
    # Critical risk — very high temp, long exposure, bad gases
    'S004':{'avg_temp_c':18.0,'humidity_percent':92,'transport_duration_hr':54,
            'product_type':'banana','ethylene_ppm':15.0,'co2_ppm':1800,'nh3_ppm':12.0,'h2s_ppm':2.5},
    # Pune GPS-demo shipment (mild conditions)
    'S005':{'avg_temp_c':4.0,'humidity_percent':65,'transport_duration_hr':1,
            'product_type':'milk','ethylene_ppm':1.5,'co2_ppm':400,'nh3_ppm':1.0,'h2s_ppm':0.05},
}

sensor_last_update    = {}

# ── Hardware device assignments ─────────────────────
device_assignments = {
    "ESP32_DEMO_001": "S001"
}

SENSOR_FRESHNESS_SECS = 120

DEFAULT_SIM_STATE = {
    'avg_temp_c':5.0,'humidity_percent':65.0,'transport_duration_hr':0.0,
    'product_type':'milk','ethylene_ppm':2.0,'co2_ppm':420.0,'nh3_ppm':1.5,'h2s_ppm':0.1,
}

def evolve_state(sid):
    if sid not in sim_state:
        sim_state[sid] = dict(DEFAULT_SIM_STATE)
        ship_match = next((s for s in DEMO_SHIPMENTS if s['id'] == sid), None)
        if ship_match:
            sim_state[sid]['product_type'] = ship_match.get('product_type','milk')
    s = sim_state[sid]
    try:
        conn = sqlite3.connect(DB_PATH)
        row = conn.execute('SELECT started_at FROM shipments WHERE id=?',(sid,)).fetchone()
        conn.close()
        if row and row[0]:
            started = datetime.fromisoformat(str(row[0]))
            s['transport_duration_hr'] = round(max(0.0,(datetime.now()-started).total_seconds()/3600.0),2)
    except Exception:
        pass
    last = sensor_last_update.get(sid)
    if last and (datetime.now()-last).total_seconds() < SENSOR_FRESHNESS_SECS:
        return s
    s['avg_temp_c']       = round(s['avg_temp_c'] + random.uniform(-0.1,0.25),2)
    s['humidity_percent'] = round(min(99,max(40,s['humidity_percent']+random.uniform(-0.5,0.5))),1)
    s['nh3_ppm']          = round(max(0,s['nh3_ppm']+random.uniform(-0.05,0.1)),2)
    return s

# ── Safe actions helper ────────────────────────────────────────
def safe_get_actions(pred, distance_km):
    """Safely call get_actions — always returns a list of dicts."""
    try:
        result = get_actions(pred, distance_km)
        # Ensure it's always a list
        if isinstance(result, list):
            return result
        elif isinstance(result, str):
            return [{'priority':'MEDIUM','action':result}]
        elif isinstance(result, dict):
            return [result]
        else:
            return [{'priority':'LOW','action':str(result)}]
    except Exception as e:
        return [{'priority':'LOW','action':'Monitor conditions'}]

# ══════════════════════════════════════════════════════════════
# GPS ENDPOINTS
# ══════════════════════════════════════════════════════════════

@app.post("/api/location")
async def update_location(data: LocationUpdate):
    if not any(s['id'] == data.shipment_id for s in DEMO_SHIPMENTS):
        raise HTTPException(status_code=404, detail=f"Shipment {data.shipment_id} not found")
    save_gps(data.shipment_id, data.lat, data.lng, data.accuracy)
    print(f"[GPS] {data.shipment_id}: lat={data.lat:.5f} lng={data.lng:.5f} acc=±{data.accuracy}m")
    return {"status":"ok","shipment_id":data.shipment_id,
            "lat":data.lat,"lng":data.lng,"timestamp":datetime.now().isoformat()}

@app.get("/api/location/{shipment_id}")
async def get_location(shipment_id: str):
    return {"shipment_id":shipment_id,"location":load_gps(shipment_id)}

# ══════════════════════════════════════════════════════════════
# MAIN ENDPOINTS
# ══════════════════════════════════════════════════════════════

@app.post("/api/devices/assign")
async def assign_device(data: dict):
    device_id = data.get("device_id")
    shipment_id = data.get("shipment_id")

    if not device_id or not shipment_id:
        raise HTTPException(status_code=400, detail="device_id and shipment_id required")

    if not any(s['id'] == shipment_id for s in DEMO_SHIPMENTS):
        raise HTTPException(status_code=404, detail="Shipment not found")

    device_assignments[device_id] = shipment_id

    print(f"[DEVICE] {device_id} assigned to shipment {shipment_id}")

    return {
        "status": "success",
        "device_id": device_id,
        "shipment_id": shipment_id
    }

@app.post("/api/predict")
async def get_prediction_endpoint(request: PredictionRequest):
    try:
        prediction = predict(request.model_dump())
        return {'success':True,'prediction':prediction,'timestamp':datetime.now().isoformat()}
    except Exception as e:
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
async def health_check_endpoint():
    try:
        predict({'avg_temp_c':5.0,'humidity_percent':70.0,'transport_duration_hr':1.0,'product_type':'milk'})
        return {'status':'healthy','ml_models':'loaded',
                'shipments_count':len(DEMO_SHIPMENTS),'timestamp':datetime.now().isoformat()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/sensor")
async def receive_sensor(data: dict):
    device_id = data.get("device_id")

    if not device_id:
        raise HTTPException(status_code=400, detail="device_id required")

    sid = device_assignments.get(device_id)

    if not sid:
        raise HTTPException(status_code=409, detail="Device is not assigned to a shipment")
    temp = float(data.get('temperature',5.0))
    hum  = float(data.get('humidity',60.0))
    co2  = float(data.get('co2',500.0))
    nh3  = float(data.get('nh3',2.0))
    h2s  = float(data.get('h2s',0.2))
    eth  = float(data.get('ethylene',5.0))
    insert_reading(sid,temp,hum,co2,nh3,h2s,eth)
    ship_match = next((s for s in DEMO_SHIPMENTS if s['id']==sid),None)
    if not ship_match:
        # Auto-register new shipment from hardware sensor
        new_ship = {
            'id': sid,
            'name': f'Live Hardware {sid}',
            'origin': 'Sensor Origin',
            'destination': 'Sensor Dest',
            'distance_km': 100.0,
            'product_type': 'milk',
            'vehicle_type': 'reefer_truck',
            'qty_kg': 500.0,
            'value_per_kg': 200.0
        }
        save_shipment_to_db(new_ship)
        DEMO_SHIPMENTS.append(new_ship)
        if sid not in sim_state:
            sim_state[sid] = dict(DEFAULT_SIM_STATE)
        sim_state[sid]['product_type'] = 'milk'
    elif sid not in sim_state:
        sim_state[sid] = dict(DEFAULT_SIM_STATE)
        sim_state[sid]['product_type'] = ship_match.get('product_type','milk')
    sim_state[sid].update({'avg_temp_c':temp,'humidity_percent':hum,
                           'co2_ppm':co2,'nh3_ppm':nh3,'h2s_ppm':h2s,'ethylene_ppm':eth})
    sensor_last_update[sid] = datetime.now()
    print(f"[ESP32] {sid}: T={temp}°C H={hum}% CO2={co2}ppm NH3={nh3}ppm")
    try:
        prediction = predict(sim_state.get(sid,{}))
        alert = prediction['risk_index'] >= 2
        if alert: print(f"⚠️ ALERT {sid}: {prediction['recommended_action']}")
        pwm_map   = {0:51,1:128,2:204,3:255}
        pwm_value = pwm_map.get(prediction['risk_index'],51)
        if prediction['quality_remaining'] < 30: pwm_value = max(pwm_value,204)
        if temp > 15: pwm_value = max(pwm_value,153)
        mode_map  = {51:'MAINTAIN',128:'MODERATE',204:'STRONG',255:'CRITICAL'}
        mode      = mode_map.get(pwm_value,'MAINTAIN')
        log_test_proof(sid,temp,hum,co2,nh3,h2s,eth,prediction,pwm_value,mode)
        return {'status':'ok','shipment_id':sid,
                'prediction':{'risk_index':prediction['risk_index'],'risk_level':prediction['risk_level'],
                              'quality_remaining':prediction['quality_remaining'],
                              'hours_to_spoilage':prediction['hours_to_spoilage'],
                              'recommended_action':prediction.get('recommended_action','')},
                'cooling_action':{'pwm_value':pwm_value,'mode':mode},
                'alert_triggered':alert,'timestamp':datetime.now().isoformat()}
    except Exception as e:
        print(f"[ERROR] ML prediction failed: {e}")
        return {'status':'ok','message':'Saved but ML failed','error':str(e)}

# ── CREATE SHIPMENT (FIXED) ────────────────────────────────────
@app.post("/api/shipments")
async def create_shipment_endpoint(req: NewShipmentRequest):
    # ── Generate clean numeric ID like S004, S005 ──
    if req.id:
        shipment_id = str(req.id).strip()
    else:
        existing_nums = []
        for s in DEMO_SHIPMENTS:
            try:
                num = int(str(s['id']).replace('S','').replace('s',''))
                existing_nums.append(num)
            except:
                pass
        next_num = max(existing_nums, default=0) + 1
        shipment_id = f"S{next_num:03d}"

    new_ship = {
        'id':           shipment_id,
        'name':         req.name,
        'origin':       req.origin,
        'destination':  req.destination,
        'distance_km':  float(req.distance_km),
        'product_type': req.product_type,
        'vehicle_type': req.vehicle_type,
        'qty_kg':       float(req.qty_kg),
        'value_per_kg': float(req.value_per_kg),
    }

    # Save to DB FIRST (so it persists)
    save_shipment_to_db(new_ship)

    # Add to in-memory list if not already there
    if not any(s['id'] == shipment_id for s in DEMO_SHIPMENTS):
        DEMO_SHIPMENTS.append(new_ship)

    # Initialize sim state
    features = req.features or {}
    sim_state[shipment_id] = {
        'avg_temp_c':       float(features.get('avg_temp_c', 5.0)),
        'humidity_percent': float(features.get('humidity_percent', 65.0)),
        'transport_duration_hr': 0.0,
        'product_type':     req.product_type,
        'ethylene_ppm':     float(features.get('ethylene_ppm', 2.0)),
        'co2_ppm':          float(features.get('co2_ppm', 420.0)),
        'nh3_ppm':          float(features.get('nh3_ppm', 1.5)),
        'h2s_ppm':          float(features.get('h2s_ppm', 0.1)),
    }
    insert_reading(shipment_id,
                   float(features.get('avg_temp_c',5.0)),
                   float(features.get('humidity_percent',65.0)))

    print(f"  ✅ Shipment {shipment_id} created and saved: {req.name}")
    return {"status":"success","id":shipment_id,"shipment":new_ship}

@app.delete("/api/shipments/{shipment_id}")
async def delete_shipment_endpoint(shipment_id: str):
    global DEMO_SHIPMENTS
    DEMO_SHIPMENTS = [s for s in DEMO_SHIPMENTS if s['id'] != shipment_id]
    delete_shipment_from_db(shipment_id)
    sim_state.pop(shipment_id, None)
    print(f"  🗑️  Shipment {shipment_id} deleted")
    return {"status":"deleted","id":shipment_id}

@app.get("/api/shipments/{shipment_id}/predict")
async def predict_shipment_endpoint(shipment_id: str):
    if shipment_id not in sim_state:
        raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
    state = sim_state[shipment_id]
    prediction = predict(state)
    shipment = next((s for s in DEMO_SHIPMENTS if s['id']==shipment_id),None)
    return {'success':True,'shipment_id':shipment_id,'shipment_info':shipment,
            'prediction':prediction,'current_state':state,'timestamp':datetime.now().isoformat()}

@app.post("/api/shipments/{shipment_id}/monitor")
async def monitor_shipment_endpoint(shipment_id: str, sensor_data: SensorUpdateRequest):
    if shipment_id not in sim_state:
        raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found")
    sim_state[shipment_id].update({
        'avg_temp_c':sensor_data.temperature,'humidity_percent':sensor_data.humidity,
        'ethylene_ppm':sensor_data.ethylene,'co2_ppm':sensor_data.co2,
        'nh3_ppm':sensor_data.nh3,'h2s_ppm':sensor_data.h2s,
    })
    insert_reading(shipment_id,sensor_data.temperature,sensor_data.humidity)
    prediction = predict(sim_state[shipment_id])
    alert = prediction['risk_index'] >= 2
    if alert: print(f"⚠️ ALERT for {shipment_id}: {prediction['recommended_action']}")
    return {'success':True,'shipment_id':shipment_id,'prediction':prediction,
            'alert_triggered':alert,'sensor_data':sensor_data.model_dump(),
            'timestamp':datetime.now().isoformat()}

# ── GET ALL SHIPMENTS (FIXED) ──────────────────────────────────
@app.get("/api/shipments")
async def get_shipments_endpoint():
    # Reload from DB every time to catch newly added shipments
    db_ships = load_shipments_from_db()
    db_ids   = {s['id'] for s in db_ships}

    # Merge DB shipments into in-memory list
    for s in db_ships:
        if not any(x['id'] == s['id'] for x in DEMO_SHIPMENTS):
            DEMO_SHIPMENTS.append(s)

    all_gps = load_all_gps()
    result  = []

    for ship in DEMO_SHIPMENTS:
        sid = ship['id']
        try:
            state    = evolve_state(sid)
            pred     = predict(state)

            # ── FIXED: safe_get_actions always returns list ──
            actions  = safe_get_actions(pred, float(ship.get('distance_km',500)))
            readings = get_readings(sid, limit=50)

            gps_data    = all_gps.get(sid)
            gps_age_sec = None
            if gps_data and gps_data.get('updated_at'):
                try:
                    updated     = datetime.fromisoformat(str(gps_data['updated_at']))
                    gps_age_sec = (datetime.now()-updated).total_seconds()
                except Exception:
                    pass


            # ── Quality-Risk consistency override ──────────────────────────
            # Ensures risk level always reflects actual quality_remaining,
            # overriding the ML model's independent risk classification.
            q = float(pred['quality_remaining'])
            if q <= 10:
                pred['risk_level'] = 'Critical'
                pred['risk_index'] = 3
            elif q <= 30:
                if int(pred['risk_index']) < 2:
                    pred['risk_level'] = 'High'
                    pred['risk_index'] = 2
            elif q <= 50:
                if int(pred['risk_index']) < 1:
                    pred['risk_level'] = 'Medium'
                    pred['risk_index'] = 1

            result.append({

                **ship,
                'priority_rank':      0,  # filled below
                'quality_remaining':  float(pred['quality_remaining']),
                'risk_level':         str(pred['risk_level']),
                'risk_index':         int(pred['risk_index']),
                'hours_to_spoilage':  float(pred['hours_to_spoilage']),
                'recommended_action': str(pred.get('recommended_action','')),
                'risk_probabilities': pred.get('risk_probabilities',{}),
                'actions':            actions,
                'readings':           readings,
                'current_state':      state,
                'features': {
                    'avg_temp_c':              float(state.get('avg_temp_c',5.0)),
                    'humidity_percent':        float(state.get('humidity_percent',60.0)),
                    'nh3_ppm':                 float(state.get('nh3_ppm',2.0)),
                    'co2_ppm':                 float(state.get('co2_ppm',400.0)),
                    'h2s_ppm':                 float(state.get('h2s_ppm',0.2)),
                    'ethylene_ppm':            float(state.get('ethylene_ppm',5.0)),
                    'transport_duration_hr':   float(state.get('transport_duration_hr',0.0)),
                    'temp_deviation_degree_hr':round(max(0.0,float(state.get('avg_temp_c',5.0))-4.0)*float(state.get('transport_duration_hr',1.0))/10.0,1),
                    'cumulative_damage_index': round(max(0.0,(float(state.get('avg_temp_c',5.0))-4.0)*0.005+float(state.get('nh3_ppm',2.0))*0.01),3),
                },
                'is_live': (sensor_last_update.get(sid) is not None and
                            (datetime.now()-sensor_last_update[sid]).total_seconds() < SENSOR_FRESHNESS_SECS),
                'current_location': {
                    'lat':        gps_data['lat'],
                    'lng':        gps_data['lng'],
                    'accuracy':   gps_data['accuracy'],
                    'age_seconds':round(gps_age_sec,0) if gps_age_sec is not None else None,
                    'is_live':    gps_age_sec is not None and gps_age_sec < 30,
                } if gps_data else None,
            })

        except Exception as e:
            print(f"[WARN] Skipping shipment {sid}: {e}")
            import traceback; traceback.print_exc()

    # Priority ranking
    try:
        ranked = prioritize_shipments([{
            'id':r['id'],'name':r['name'],'risk_index':r['risk_index'],
            'quality_remaining':r['quality_remaining'],
            'hours_to_spoilage':r['hours_to_spoilage'],
            'distance_km':float(r['distance_km']),
        } for r in result])
        rank_map = {r['id']:i+1 for i,r in enumerate(ranked)}
        for r in result:
            r['priority_rank'] = rank_map.get(r['id'],0)
    except Exception as e:
        print(f"[WARN] prioritize_shipments failed: {e}")
        for i,r in enumerate(result):
            r['priority_rank'] = i+1

    return result

@app.get("/api/shipment/{sid}/history")
async def get_history(sid: str):
    return get_readings(sid, limit=100)

@app.get("/api/history/{shipment_id}")
async def get_history_endpoint(shipment_id: str, limit: int = 200):
    return {"shipment_id":shipment_id,"count":0,"readings":get_readings(shipment_id,limit=limit)}

@app.post("/api/simulate/spike/{sid}")
async def simulate_spike(sid: str):
    if sid in sim_state:
        sim_state[sid]['avg_temp_c'] += 7.0
        sim_state[sid]['nh3_ppm']    += 3.0
        return {'status':'spike injected','shipment':sid}
    return {'status':'error','message':'Shipment not found'}

@app.get("/api/status")
async def status():
    return {'status':'running','timestamp':datetime.now().isoformat(),
            'shipments':len(DEMO_SHIPMENTS),'models':'loaded'}

# ── ROUTE ENDPOINTS ────────────────────────────────────────────

@app.post("/api/route/optimize")
async def optimize_route(request: RouteRequest):
    d = float(request.distance_km or 500)
    speed = {'reefer_truck':65,'insulated_van':55,'open_truck':70}.get(request.vehicle_type,60)
    fuel  = {'reefer_truck':0.35,'insulated_van':0.28,'open_truck':0.40}.get(request.vehicle_type,0.35)
    return {"status":"success","data":{
        "origin":request.origin,"destination":request.destination,
        "distance_km":d,"estimated_hours":round(d/speed,1),
        "vehicle_type":request.vehicle_type,
        "fuel_liters":round(d*fuel,2),"co2_emission_kg":round(d*fuel*2.68,2)}}

@app.post("/api/v1/map/emission")
async def calculate_emission(request: EmissionRequest):
    factor = {'reefer_truck':0.95,'insulated_van':0.75,'open_truck':1.05}.get(request.vehicle_type,0.85)
    return {"status":"success","data":{
        "emission":round(float(request.distance_km)*factor,2),
        "distance_km":request.distance_km,"vehicle_type":request.vehicle_type,"emission_factor":factor}}

@app.get("/api/v1/map/emission")
async def get_emission_info():
    return {"status":"success","data":{"emission":0,"route":[],"message":"Use POST method"}}

@app.get("/api/route/cities")
async def get_cities():
    return {"status":"success","data":[
        'Mumbai','Delhi','Bangalore','Hyderabad','Chennai','Kolkata','Pune',
        'Ahmedabad','Jaipur','Surat','Lucknow','Kanpur','Nagpur','Indore']}

@app.post("/api/route/priority")
async def get_priority_routes(shipment_ids: list):
    all_s = []
    for ship in DEMO_SHIPMENTS:
        if ship['id'] not in shipment_ids: continue
        try:
            pred = predict(sim_state.get(ship['id'],{}))
            all_s.append({"id":ship['id'],"name":ship['name'],"origin":ship['origin'],
                "destination":ship['destination'],"distance_km":float(ship['distance_km']),
                "risk_index":pred['risk_index'],"hours_to_spoilage":pred['hours_to_spoilage'],
                "quality_remaining":pred['quality_remaining']})
        except:
            pass
    sorted_s = sorted(all_s,key=lambda x:(x['risk_index'],-x['hours_to_spoilage']),reverse=True)
    return {"status":"success","data":{
        "priority_sequence":sorted_s,
        "total_distance":sum(float(s['distance_km']) for s in sorted_s),
        "critical_count":sum(1 for s in sorted_s if s['risk_index']>=3)}}

@app.get("/api/shipment/{sid}/daily-history")
async def get_daily_history(sid: str):
    conn = sqlite3.connect(DB_PATH)
    rows = conn.execute('''
        SELECT DATE(timestamp) as date,
               AVG(temperature), AVG(humidity),
               AVG(co2_ppm), AVG(nh3_ppm),
               AVG(h2s_ppm), AVG(ethylene_ppm),
               COUNT(*)
        FROM sensor_readings
        WHERE shipment_id=?
        GROUP BY DATE(timestamp)
        ORDER BY date DESC LIMIT 30
    ''', (sid,)).fetchall()
    conn.close()

    # Look up product_type for this shipment so predict() works correctly
    ship_match = next((s for s in DEMO_SHIPMENTS if s['id'] == sid), None)
    product_type = ship_match.get('product_type', 'milk') if ship_match else 'milk'

    result = []
    for r in rows:
        avg_temp     = round(r[1] or 0, 1)
        avg_humidity = round(r[2] or 0, 1)
        avg_co2      = round(r[3] or 0, 0)
        avg_nh3      = round(r[4] or 0, 2)
        avg_h2s      = round(r[5] or 0, 3)
        avg_ethylene = round(r[6] or 0, 1)
        readings_count = r[7]

        # Run ML prediction for this day using daily-average sensor values
        quality_predicted       = None
        risk_level_predicted    = None
        hours_to_spoilage_pred  = None
        try:
            day_state = {
                'avg_temp_c':           avg_temp,
                'humidity_percent':     avg_humidity,
                'co2_ppm':              avg_co2,
                'nh3_ppm':              avg_nh3,
                'h2s_ppm':              avg_h2s,
                'ethylene_ppm':         avg_ethylene,
                'transport_duration_hr': 0.0,
                'product_type':         product_type,
            }
            pred = predict(day_state)
            quality_predicted       = float(pred.get('quality_remaining', 0))
            risk_level_predicted    = str(pred.get('risk_level', 'Unknown'))
            hours_to_spoilage_pred  = float(pred.get('hours_to_spoilage', 0))
        except Exception as e:
            print(f"[daily-history] predict failed for {sid} on {r[0]}: {e}")

        result.append({
            'date':                   r[0],
            'avg_temp':               avg_temp,
            'avg_humidity':           avg_humidity,
            'avg_co2':                avg_co2,
            'avg_nh3':                avg_nh3,
            'avg_h2s':                avg_h2s,
            'avg_ethylene':           avg_ethylene,
            'readings_count':         readings_count,
            'quality_predicted':      quality_predicted,
            'risk_level_predicted':   risk_level_predicted,
            'hours_to_spoilage_pred': hours_to_spoilage_pred,
        })
    return result

# ══════════════════════════════════════════════════════════════
# START SERVER
# ══════════════════════════════════════════════════════════════

if __name__ == '__main__':
    print("="*55)
    print("  IntelliCold Backend v2.0 Starting...")
    print("="*55)
    init_db()
    print(f"  ✅ Database ready — {len(DEMO_SHIPMENTS)} shipments loaded")
    print("  ✅ GPS location table ready")
    print("  ✅ ML models loaded")
    print("  ✅ API running at http://0.0.0.0:5000")
    print("="*55)
    uvicorn.run(app, host="0.0.0.0", port=5000)
