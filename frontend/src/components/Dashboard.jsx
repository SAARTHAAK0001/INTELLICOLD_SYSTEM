// import { useState, useEffect, useRef } from 'react';
// import {
//   LineChart, Line, AreaChart, Area,
//   XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
// } from 'recharts';
// import { PRODUCT_CONFIG, VEHICLE_CONFIG } from '../data/constants';
// import './Dashboard.css';

// const RISK_COLOR = { Low: '#00e676', Medium: '#ffca28', High: '#ff6d00', Critical: '#ff1744' };
// const RISK_EMOJI = { Low: '🟢', Medium: '🟡', High: '🟠', Critical: '🔴' };  // ✅ Add this line

// // Build temp history — always shows last 72 minutes on X-axis
// function buildTempHistory(readings, baseTemp) {
//   const WINDOW_MINS = 72;
//   const NUM_POINTS = 13; // every 6 minutes: -72m, -66m, ... -6m, now
//   const stepMins = WINDOW_MINS / (NUM_POINTS - 1);

//   if (readings && readings.length > 0) {
//     const sorted = [...readings].reverse();
//     const nowMs = Date.now();

//     // Map readings to minutes-ago within the 72-min window
//     const sparse = sorted.map(r => {
//       const ts = r.timestamp ? new Date(r.timestamp).getTime() : nowMs;
//       const minsAgo = (nowMs - ts) / 60_000;
//       return { minsAgo, temp: +(r.temperature || baseTemp || 5).toFixed(2) };
//     }).filter(p => p.minsAgo <= WINDOW_MINS);

//     // Snap onto fixed NUM_POINTS grid
//     return Array.from({ length: NUM_POINTS }, (_, i) => {
//       const targetMinAgo = WINDOW_MINS - i * stepMins;
//       const label = targetMinAgo === 0 ? 'now' : `-${Math.round(targetMinAgo)}m`;

//       let closest = sparse[0];
//       let minDiff = Infinity;
//       for (const p of sparse) {
//         const diff = Math.abs(p.minsAgo - targetMinAgo);
//         if (diff < minDiff) { minDiff = diff; closest = p; }
//       }
//       return {
//         time: label,
//         temp: closest ? closest.temp : +(baseTemp + Math.sin(i * 0.5) * 1.2).toFixed(2),
//         safe: baseTemp,
//       };
//     });
//   }

//   // Fallback: simulate 72-minute profile
//   return Array.from({ length: NUM_POINTS }, (_, i) => {
//     const mAgo = WINDOW_MINS - i * stepMins;
//     return {
//       time: mAgo === 0 ? 'now' : `-${Math.round(mAgo)}m`,
//       temp: +(baseTemp + Math.sin(i * 0.55) * 1.4 + (Math.random() - 0.5) * 0.9).toFixed(2),
//       safe: baseTemp,
//     };
//   });
// }

// // Generate quality forecast
// function genQualForecast(quality, hoursSafe) {
//   return Array.from({ length: 13 }, (_, i) => {
//     const hrs = i * 2;
//     const rate = quality / Math.max(hoursSafe, 0.1);
//     return { time: `+${hrs}h`, quality: Math.max(0, +(quality - rate * hrs).toFixed(1)) };
//   });
// }

// function ShipCard({ ship, selected, onSelect, onRemove }) {
//   const cfg = PRODUCT_CONFIG[ship.product_type] || {};
//   const rc = RISK_COLOR[ship.risk_level] || '#fff';
//   return (
//     <div className={`ship-card ${selected ? 'active' : ''}`} onClick={() => onSelect(ship.id)}>
//       <div className="ship-card-left">
//         <div className="ship-rank" style={{ borderColor: rc, color: rc }}>#{ship.priority_rank}</div>
//         <div className="ship-icon">{cfg.icon || '📦'}</div>
//       </div>
//       <div className="ship-card-body">
//         <div className="ship-card-top">
//           <span className="ship-name">{ship.name}</span>
//           <span className={`rb rb-${ship.risk_level}`}>
//             {RISK_EMOJI[ship.risk_level]} {ship.risk_level}
//           </span>
//         </div>
//         <div className="ship-route">{ship.origin} → {ship.destination} · {ship.distance_km}km</div>
//         <div className="ship-stats-row">
//           <span className="ship-stat">
//             <span style={{ color: rc, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13 }}>
//               {ship.quality_remaining}%
//             </span> quality
//           </span>
//           <span className="ship-stat" style={{ color: ship.hours_to_spoilage < 8 ? '#ff1744' : 'var(--dim)' }}>
//             {ship.hours_to_spoilage}h safe
//           </span>
//           <span className="ship-stat">{(ship.qty_kg || 500).toLocaleString()} kg</span>
//         </div>
//         <div className="ship-qbar-bg">
//           <div className="ship-qbar-fg" style={{ width: ship.quality_remaining + '%', background: rc }} />
//         </div>
//       </div>
//       <button
//         className="ship-remove btn btn-ghost btn-sm"
//         onClick={e => { e.stopPropagation(); onRemove(ship.id); }}
//         title="Remove shipment"
//       >✕</button>
//     </div>
//   );
// }

// function SensorCard({ label, value, unit, color }) {
//   return (
//     <div className="sensor-card">
//       <div className="sensor-label">{label}</div>
//       <div className="sensor-val" style={{ color: color || 'var(--white)' }}>
//         {value}<span className="sensor-unit">{unit}</span>
//       </div>
//     </div>
//   );
// }

// const CustomTooltip = ({ active, payload, label }) => {
//   if (!active || !payload?.length) return null;
//   return (
//     <div style={{ 
//       background: 'var(--bg-card)', 
//       border: '1px solid var(--border)', 
//       padding: '8px 12px', 
//       borderRadius: 6, 
//       fontSize: 11,
//       color: 'var(--text-primary)'
//     }}>
//       <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
//       {payload.map((p, i) => (
//         <div key={i} style={{ color: 'var(--text-primary)' }}>
//           {p.name}: <strong style={{ color: p.color }}>{p.value}</strong>
//         </div>
//       ))}
//     </div>
//   );
// };

// const API = 'http://localhost:5000/api';

// // Hook: fetch sensor history for selected shipment
// function useSensorHistory(shipmentId) {
//   const [history, setHistory] = useState([]);
//   const timerRef = useRef(null);

//   useEffect(() => {
//     if (!shipmentId) { setHistory([]); return; }
//     const fetchHistory = async () => {
//       try {
//         const res = await fetch(`${API}/history/${shipmentId}?limit=200`);
//         const data = await res.json();
//         setHistory(data.readings || []);
//       } catch { /* offline – keep previous */ }
//     };
//     fetchHistory();
//     timerRef.current = setInterval(fetchHistory, 5000);
//     return () => clearInterval(timerRef.current);
//   }, [shipmentId]);

//   return history;
// }

// export default function Dashboard({ shipments, selected, onSelect, onSpike, onAdd, onRemove }) {
//   const sorted = [...shipments].sort((a, b) => a.priority_rank - b.priority_rank);
//   const cfg = selected ? (PRODUCT_CONFIG[selected.product_type] || {}) : {};
//   const vcfg = selected ? (VEHICLE_CONFIG[selected.vehicle_type] || {}) : {};
//   const f = selected?.features || {};

//   const tempData  = selected ? buildTempHistory(selected.readings, f.avg_temp_c || 5) : [];
//   const qualData  = selected ? genQualForecast(selected.quality_remaining, selected.hours_to_spoilage) : [];
//   const qc = selected ? (RISK_COLOR[selected.risk_level] || '#fff') : '#fff';

//   const sensorHistory = useSensorHistory(selected?.id); // still fetches so the count is accurate, but not rendered
//   void sensorHistory; // suppress unused warning

//   const tempColor = f.avg_temp_c > (cfg.safeTemp || 4) + 3 ? 'var(--high)'
//                   : f.avg_temp_c > (cfg.safeTemp || 4) ? 'var(--medium)'
//                   : 'var(--safe)';

//   return (
//     <div className="dashboard-layout">

//       {/* ── LEFT: Shipment List ── */}
//       <div className="dash-left">
//         <div className="panel" style={{ height: '100%' }}>
//           <div className="panel-title" style={{ justifyContent: 'space-between' }}>
//             <span>▶ PRIORITY QUEUE</span>
//             <button className="btn btn-primary btn-sm" onClick={onAdd}>+ ADD</button>
//           </div>
//           <div className="ship-list">
//             {sorted.map(s => (
//               <ShipCard
//                 key={s.id} ship={s}
//                 selected={s.id === selected?.id}
//                 onSelect={onSelect}
//                 onRemove={onRemove}
//               />
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* ── RIGHT: Detail ── */}
//       <div className="dash-right">

//         {/* Row 1 */}
//         <div className="detail-row1">

//           {/* Quality Panel */}
//           <div className="panel">
//             <div className="panel-title">◈ PRODUCT QUALITY</div>
//             {selected ? (
//               <div className="quality-block fade-up">
//                 <div className="quality-header">
//                   <div>
//                     <div className="quality-big" style={{ color: qc }}>{selected.quality_remaining}%</div>
//                     <div className="quality-bar-bg">
//                       <div className="quality-bar-fg" style={{ width: selected.quality_remaining + '%', background: qc }} />
//                     </div>
//                     <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
//                       <span className={`rb rb-${selected.risk_level}`}>
//                         {RISK_EMOJI[selected.risk_level]} {selected.risk_level} RISK
//                       </span>
//                       <span style={{ fontSize: 10, color: selected.hours_to_spoilage < 8 ? 'var(--critical)' : 'var(--dim)' }}>
//                         RSL: {selected.hours_to_spoilage}h
//                       </span>
//                     </div>
//                   </div>
//                   <div className="product-icon-big">{cfg.icon}</div>
//                 </div>
//                 <div className="quality-meta">
//                   <div className="meta-row"><span className="meta-k">Product</span><span className="meta-v">{cfg.label || selected.product_type}</span></div>
//                   <div className="meta-row"><span className="meta-k">Quantity</span><span className="meta-v">{(selected.qty_kg || 500).toLocaleString()} kg</span></div>
//                   <div className="meta-row"><span className="meta-k">Vehicle</span><span className="meta-v">{vcfg.icon} {vcfg.label || selected.vehicle_type}</span></div>
//                   <div className="meta-row"><span className="meta-k">Route</span><span className="meta-v">{selected.origin} → {selected.destination}</span></div>
//                   <div className="meta-row"><span className="meta-k">Safe Temp</span><span className="meta-v" style={{ color: 'var(--safe)' }}>≤ {cfg.safeTemp || 4}°C</span></div>
//                   <div className="meta-row">
//                     <span className="meta-k">Risk Value</span>
//                     <span className="meta-v" style={{ color: 'var(--medium)' }}>
//                       ₹{Math.round((selected.qty_kg || 500) * (selected.value_per_kg || 200) * (1 - selected.quality_remaining / 100)).toLocaleString('en-IN')}
//                     </span>
//                   </div>
//                   {/* Add before the closing </div> of quality-meta */}
//                   <div className="meta-row" style={{ 
//                     marginTop: '12px', 
//                     padding: '10px', 
//                     background: 'rgba(0,200,240,0.05)', 
//                     borderRadius: '6px',
//                     borderLeft: '3px solid var(--accent)'
//                   }}>
//                     <span className="meta-k">AI Recommendation</span>
//                     <span className="meta-v" style={{ color: 'var(--accent)', fontWeight: 600 }}>
//                       {selected.recommended_action}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             ) : <div className="empty-state">Select a shipment to view details</div>}
//           </div>

//           {/* Sensors */}
//           <div className="panel">
//             <div className="panel-title" style={{ justifyContent: 'space-between' }}>
//               <span>◈ LIVE SENSOR DATA</span>
//               {selected?.is_live && (
//                 <span style={{ fontSize: 9, color: '#00e676', border: '1px solid #00e676', borderRadius: 4, padding: '2px 6px', letterSpacing: 1 }}>
//                   ⬤ ESP32 LIVE
//                 </span>
//               )}
//             </div>
//             {selected ? (
//               <div className="sensor-grid fade-up">
//                 {/* Environment Data */}
//                 <SensorCard label="Temperature"    value={(f.avg_temp_c || 0).toFixed(1)} unit="°C" color={tempColor} />
//                 <SensorCard label="Humidity"       value={(f.humidity_percent || 0).toFixed(0)} unit="%" />
//                 <SensorCard label="NH₃"      value={(f.nh3_ppm || 0).toFixed(1)} unit="ppm"
//                   color={f.nh3_ppm > 6 ? 'var(--high)' : 'var(--text)'} />
//                 <SensorCard label="CO₂"      value={(f.co2_ppm || 0).toFixed(0)} unit="ppm"
//                   color={f.co2_ppm > 1000 ? 'var(--high)' : 'var(--text)'} />
//                 <SensorCard label="H₂S"      value={(f.h2s_ppm || 0).toFixed(2)} unit="ppm"
//                   color={f.h2s_ppm > 0.5 ? 'var(--critical)' : 'var(--text)'} />
//                 <SensorCard label="Ethylene" value={(f.ethylene_ppm || 0).toFixed(1)} unit="ppm"
//                   color={f.ethylene_ppm > 5 ? 'var(--high)' : 'var(--text)'} />
//                 <SensorCard label="Exposure"  value={(f.transport_duration_hr || 0).toFixed(1)} unit="h" />
//                 {/* Deviation & Damage */}
//                 <SensorCard 
//                   label="Temp Deviation" 
//                   value={Math.max(0, (f.avg_temp_c || 0) - (cfg.safeTemp || 4)).toFixed(1)} 
//                   unit="°C"
//                   color={Math.max(0, (f.avg_temp_c || 0) - (cfg.safeTemp || 4)) > 3 ? 'var(--high)' : 'var(--text)'} 
//                 />
//                 <SensorCard 
//                   label="Heat Exposure" 
//                   value={(f.temp_deviation_degree_hr || 0).toFixed(1)} 
//                   unit="°C·h"
//                   color={f.temp_deviation_degree_hr > 30 ? 'var(--high)' : 'var(--text)'} 
//                 />
//                 <SensorCard 
//                   label="Thermal Damage Score"     
//                   value={(f.cumulative_damage_index || 0).toFixed(2)} 
//                   unit=""
//                   color={f.cumulative_damage_index > 1 ? 'var(--critical)' : f.cumulative_damage_index > 0.4 ? 'var(--high)' : 'var(--safe)'} 
//                 />
  
//                 {/* AI Prediction */}
//                 <SensorCard 
//                   label="Remaining Shelf Life" 
//                   value={selected.hours_to_spoilage.toFixed(1)} 
//                   unit="hours"
//                   color={selected.hours_to_spoilage < 8 ? 'var(--critical)' : selected.hours_to_spoilage < 24 ? 'var(--medium)' : 'var(--safe)'} 
//                 />
//               </div>
//             ) : <div className="empty-state">Select a shipment</div>}
//           </div>
//         </div>

//         {/* Row 2: Charts */}
//         <div className="detail-row2">

//           {/* Temp Chart */}
//           <div className="panel">
//             <div className="panel-title" style={{ justifyContent: 'space-between' }}>
//               <span>▶ TEMPERATURE TREND</span>
//               {selected && (
//                 <button className="btn btn-danger btn-sm" onClick={() => onSpike(selected.id)}>
//                   ⚡ INJECT SPIKE
//                 </button>
//               )}
//             </div>
//             {selected ? (
//               <ResponsiveContainer width="100%" height={175}>
//                 <AreaChart data={tempData}>
//                   <defs>
//                     <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
//                       <stop offset="5%"  stopColor="#00c8f0" stopOpacity={0.25} />
//                       <stop offset="95%" stopColor="#00c8f0" stopOpacity={0.02} />
//                     </linearGradient>
//                   </defs>
//                   <CartesianGrid strokeDasharray="3 3" stroke="#0f2e47" />
//                   <XAxis dataKey="time" tick={{ fill: '#3a6480', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
//                   <YAxis tick={{ fill: '#3a6480', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
//                   <Tooltip content={<CustomTooltip />} />
//                   <ReferenceLine y={cfg.safeTemp || 4} stroke="rgba(255,23,68,0.5)" strokeDasharray="5 4"
//                     label={{ value: `Safe ${cfg.safeTemp || 4}°C`, fill: 'rgba(255,23,68,0.7)', fontSize: 8 }} />
//                   <Area type="monotone" dataKey="temp" stroke="#00c8f0" fill="url(#tempGrad)"
//                     strokeWidth={2} dot={{ r: 2, fill: '#00c8f0' }} name="Temp (°C)" />
//                 </AreaChart>
//               </ResponsiveContainer>
//             ) : <div className="empty-state chart-empty">Select a shipment to view temperature trend</div>}
//           </div>

//           {/* Quality Forecast */}
//           <div className="panel">
//             <div className="panel-title">▶ QUALITY DEGRADATION FORECAST</div>
//             {selected ? (
//               <ResponsiveContainer width="100%" height={175}>
//                 <AreaChart data={qualData}>
//                   <defs>
//                     <linearGradient id="qualGrad" x1="0" y1="0" x2="0" y2="1">
//                       <stop offset="5%"  stopColor={qc} stopOpacity={0.2} />
//                       <stop offset="95%" stopColor={qc} stopOpacity={0.02} />
//                     </linearGradient>
//                   </defs>
//                   <CartesianGrid strokeDasharray="3 3" stroke="#0f2e47" />
//                   <XAxis dataKey="time" tick={{ fill: '#3a6480', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
//                   <YAxis domain={[0, 100]} tick={{ fill: '#3a6480', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
//                   <Tooltip content={<CustomTooltip />} />
//                   <ReferenceLine y={25} stroke="rgba(255,109,0,0.4)" strokeDasharray="4 3"
//                     label={{ value: 'Unsafe 25%', fill: 'rgba(255,109,0,0.6)', fontSize: 8 }} />
//                   <Area type="monotone" dataKey="quality" stroke={qc} fill="url(#qualGrad)"
//                     strokeWidth={2} dot={false} name="Quality (%)" />
//                 </AreaChart>
//               </ResponsiveContainer>
//             ) : <div className="empty-state chart-empty">Select a shipment to view forecast</div>}
//           </div>
//         </div>

//         {/* Row 3: Actions + Table */}
//         <div className="detail-row3">

//           {/* AI Recommendations */}
//           <div className="panel">
//             <div className="panel-title">◈ AI RECOMMENDATIONS</div>
//             {selected ? (
//               <div className="action-list">
//                {(selected.actions || []).map((a, i) => {
//   const text = typeof a === 'object' ? (a.action || a.priority || JSON.stringify(a)) : String(a);
//   const cls = text.includes('CRITICAL') || text.includes('EMERGENCY') ? 'crit'
//             : text.includes('HIGH') || text.includes('⚠️') || text.includes('Expedite') ? 'high'
//             : text.includes('MEDIUM') || text.includes('🔶') || text.includes('Monitor') ? 'med' : '';
//   return (
//     <div key={i} className={`action-item ${cls} slide-in`} style={{ animationDelay: `${i * 0.06}s` }}>
//       {text}
//     </div>
//   );
// })}
//               </div>
//             ) : <div className="empty-state">Select a shipment</div>}
//           </div>

//           {/* Priority Table */}
//           <div className="panel">
//             <div className="panel-title">▶ DELIVERY PRIORITY TABLE</div>
//             <div style={{ overflowX: 'auto' }}>
//               <table className="data-table">
//                 <thead>
//                   <tr>
//                     <th>#</th><th>SHIPMENT</th><th>PRODUCT</th><th>QTY</th>
//                     <th>RISK</th><th>QUALITY</th><th>RSL (hours)</th><th>DIST</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {sorted.map(s => {
//                     const rc = RISK_COLOR[s.risk_level] || '#fff';
//                     const cfg2 = PRODUCT_CONFIG[s.product_type] || {};
//                     return (
//                       <tr key={s.id} onClick={() => onSelect(s.id)}
//                         style={{ background: s.id === selected?.id ? 'rgba(0,200,240,0.04)' : '' }}>
//                         <td style={{ fontFamily: 'var(--font-display)', color: s.priority_rank === 1 ? 'var(--critical)' : s.priority_rank === 2 ? 'var(--high)' : 'var(--dim)', fontWeight: 700 }}>
//                           #{s.priority_rank}
//                         </td>
//                         <td>
//                           <div style={{ color: 'var(--white)', fontSize: 11 }}>{s.name}</div>
//                           <div style={{ color: 'var(--dim)', fontSize: 9 }}>{s.origin} → {s.destination}</div>
//                         </td>
//                         <td>{cfg2.icon} {cfg2.label || s.product_type}</td>
//                         <td style={{ fontFamily: 'var(--font-display)', fontSize: 11 }}>{(s.qty_kg || 500).toLocaleString()}</td>
//                         <td><span className={`rb rb-${s.risk_level}`}>{s.risk_level}</span></td>
//                         <td style={{ fontFamily: 'var(--font-display)', color: rc, fontWeight: 700 }}>{s.quality_remaining}%</td>
//                         <td style={{ color: s.hours_to_spoilage < 8 ? 'var(--critical)' : 'var(--text)', fontFamily: 'var(--font-display)' }}>
//                           {s.hours_to_spoilage}h
//                         </td>
//                         <td style={{ color: 'var(--dim)' }}>{s.distance_km}km</td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//         </div>

//       </div>
//     </div>
//   );
// }

import { useState, useEffect, useRef } from 'react';
import {
  LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { PRODUCT_CONFIG, VEHICLE_CONFIG } from '../data/constants';
import './Dashboard.css';

const RISK_COLOR = { Low: '#00e676', Medium: '#ffca28', High: '#ff6d00', Critical: '#ff1744' };
const RISK_EMOJI = { Low: '🟢', Medium: '🟡', High: '🟠', Critical: '🔴' };

const API = 'http://localhost:5000/api';

function useSensorHistory(shipmentId) {
  const [history, setHistory] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!shipmentId) { setHistory([]); return; }
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API}/history/${shipmentId}?limit=20`);
        const data = await res.json();
        setHistory(data.readings || []);
      } catch { /* offline */ }
    };
    fetchHistory();
    timerRef.current = setInterval(fetchHistory, 5000);
    return () => clearInterval(timerRef.current);
  }, [shipmentId]);

  return history;
}

function formatRealHistory(readings, baseTemp) {
  if (readings && readings.length > 0) {
    const sorted = [...readings].reverse();
    return sorted.map(r => ({
      time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      temp: +(r.temperature || baseTemp || 5).toFixed(2),
      safe: baseTemp
    }));
  }
  return [];
}

function buildTempHistory(readings, baseTemp) {
  const WINDOW_MINS = 72, NUM_POINTS = 13;
  const stepMins = WINDOW_MINS / (NUM_POINTS - 1);
  return Array.from({ length: NUM_POINTS }, (_, i) => {
    const mAgo = WINDOW_MINS - i * stepMins;
    return { time: mAgo===0?'now':`-${Math.round(mAgo)}m`,
      temp: +(baseTemp + Math.sin(i*0.55)*1.4 + (Math.random()-0.5)*0.9).toFixed(2), safe: baseTemp };
  });
}

function genQualForecast(quality, hoursSafe) {
  return Array.from({ length: 13 }, (_, i) => {
    const hrs = i * 2;
    const rate = quality / Math.max(hoursSafe, 0.1);
    return { time: `+${hrs}h`, quality: Math.max(0, +(quality - rate * hrs).toFixed(1)) };
  });
}

function ShipCard({ ship, selected, onSelect, onRemove }) {
  const cfg = PRODUCT_CONFIG[ship.product_type] || {};
  const rc = RISK_COLOR[ship.risk_level] || '#fff';
  return (
    <div className={`ship-card ${selected ? 'active' : ''}`} onClick={() => onSelect(ship.id)}>
      <div className="ship-card-left">
        <div className="ship-rank" style={{ borderColor: rc, color: rc }}>#{ship.priority_rank}</div>
        <div className="ship-icon">{cfg.icon || '📦'}</div>
      </div>
      <div className="ship-card-body">
        <div className="ship-card-top">
          <span className="ship-name">{ship.name}</span>
          <span className={`rb rb-${ship.risk_level}`}>{RISK_EMOJI[ship.risk_level]} {ship.risk_level}</span>
        </div>
        <div className="ship-route">{ship.origin} → {ship.destination} · {ship.distance_km}km</div>
        <div className="ship-stats-row">
          <span className="ship-stat">
            <span style={{ color: rc, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13 }}>
              {ship.quality_remaining}%
            </span> quality
          </span>
          <span className="ship-stat" style={{ color: ship.hours_to_spoilage <= 0 ? '#ff1744' : ship.hours_to_spoilage < 8 ? '#ff1744' : 'var(--dim)' }}>
            {ship.hours_to_spoilage <= 0 ? 'Quality life expired' : `${ship.hours_to_spoilage}h safe`}
          </span>
          <span className="ship-stat">{(ship.qty_kg || 500).toLocaleString()} kg</span>
        </div>
        <div className="ship-qbar-bg">
          <div className="ship-qbar-fg" style={{ width: ship.quality_remaining + '%', background: rc }} />
        </div>
      </div>
      <button className="ship-remove btn btn-ghost btn-sm"
        onClick={e => { e.stopPropagation(); onRemove(ship.id); }} title="Remove">✕</button>
    </div>
  );
}

function SensorCard({ label, value, unit, color }) {
  return (
    <div className="sensor-card">
      <div className="sensor-label">{label}</div>
      <div className="sensor-val" style={{ color: color || 'var(--white)' }}>
        {value}<span className="sensor-unit">{unit}</span>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-card)',border:'1px solid var(--border)',
      padding:'8px 12px',borderRadius:6,fontSize:11,color:'var(--text-primary)' }}>
      <div style={{ color:'var(--text-secondary)',marginBottom:4 }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i}>{p.name}: <strong style={{ color:p.color }}>{p.value}</strong></div>
      ))}
    </div>
  );
};

// ── HISTORY PANEL ─────────────────────────────────────────────
function HistoryPanel({ shipId, productType }) {
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [selected, setSelected] = useState(null); // selected date record

  const cfg = PRODUCT_CONFIG[productType] || {};

  useEffect(() => {
    if (!shipId) return;
    setLoading(true);
    fetch(`${API}/shipment/${shipId}/daily-history`)
      .then(r => r.json())
      .then(data => { setRecords(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [shipId]);

  if (!shipId) return <div className="empty-state">Select a shipment to view history</div>;
  if (loading)  return <div className="empty-state">Loading history...</div>;
  if (!records.length) return (
    <div className="empty-state">
      No recorded history yet.<br/>
      <span style={{ fontSize:10,color:'var(--dim)' }}>
        Data will appear here once sensor readings are stored.
      </span>
    </div>
  );

  const SENSOR_FIELDS = [
    { key:'avg_temp',      label:'Avg Temp',    unit:'°C',  color: (v) => v > (cfg.safeTemp||4)+3 ? 'var(--critical)' : v > (cfg.safeTemp||4) ? 'var(--high)' : 'var(--safe)' },
    { key:'avg_humidity',  label:'Humidity',    unit:'%',   color: () => 'var(--white)' },
    { key:'avg_co2',       label:'CO₂',         unit:'ppm', color: (v) => v > 1000 ? 'var(--high)' : 'var(--white)' },
    { key:'avg_nh3',       label:'NH₃',         unit:'ppm', color: (v) => v > 6 ? 'var(--high)' : 'var(--white)' },
    { key:'avg_h2s',       label:'H₂S',         unit:'ppm', color: (v) => v > 0.5 ? 'var(--critical)' : 'var(--white)' },
    { key:'avg_ethylene',  label:'Ethylene',    unit:'ppm', color: (v) => v > 5 ? 'var(--high)' : 'var(--white)' },
  ];

  return (
    <div className="history-panel">
      {/* Date list */}
      <div className="history-dates">
        {records.map(r => {
          const qColor = r.risk_level_predicted === 'Critical' ? 'var(--critical)'
                       : r.risk_level_predicted === 'High'     ? 'var(--high)'
                       : r.risk_level_predicted === 'Medium'   ? 'var(--medium)'
                       : 'var(--safe)';
          return (
            <div key={r.date}
              className={`history-date-card ${selected?.date === r.date ? 'active' : ''}`}
              onClick={() => setSelected(r)}>
              <div className="history-date-label">{r.date}</div>
              <div className="history-date-temp" style={{
                color: r.avg_temp > (cfg.safeTemp||4)+3 ? 'var(--critical)'
                     : r.avg_temp > (cfg.safeTemp||4) ? 'var(--high)' : 'var(--safe)'
              }}>
                {r.avg_temp}°C
              </div>
              {r.quality_predicted != null && (
                <div style={{ fontSize:11, fontWeight:700, color:qColor, fontFamily:'var(--font-display)', marginTop:2 }}>
                  {r.quality_predicted.toFixed(1)}% quality
                </div>
              )}
              <div className="history-date-meta">{r.readings_count} readings</div>
            </div>
          );
        })}
      </div>

      {/* Selected day detail */}
      {selected ? (
        <div className="history-detail fade-up">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
            <div style={{ fontSize:13, fontWeight:700, color:'var(--white)' }}>
              📅 {selected.date}
            </div>
            <div style={{ fontSize:10, color:'var(--dim)' }}>
              {selected.readings_count} sensor readings recorded
            </div>
          </div>
          <div className="sensor-grid">
            {SENSOR_FIELDS.map(f => (
              <SensorCard
                key={f.key}
                label={f.label}
                value={selected[f.key]}
                unit={f.unit}
                color={f.color(selected[f.key])}
              />
            ))}
          </div>

          {/* Quality Prediction Block */}
          {selected.quality_predicted != null && (() => {
            const qc = selected.risk_level_predicted === 'Critical' ? 'var(--critical)'
                     : selected.risk_level_predicted === 'High'     ? 'var(--high)'
                     : selected.risk_level_predicted === 'Medium'   ? 'var(--medium)'
                     : 'var(--safe)';
            const qEmoji = selected.risk_level_predicted === 'Critical' ? '🔴'
                         : selected.risk_level_predicted === 'High'     ? '🟠'
                         : selected.risk_level_predicted === 'Medium'   ? '🟡' : '🟢';
            return (
              <div style={{ marginTop:14, padding:'12px 14px',
                background:'rgba(0,200,240,0.05)', borderRadius:8,
                border:'1px solid rgba(0,200,240,0.15)' }}>
                <div style={{ fontSize:9, color:'var(--accent)', letterSpacing:2,
                  marginBottom:10, fontWeight:600 }}>◈ PREDICTED PRODUCT QUALITY (ML MODEL)</div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
                  {/* Quality % */}
                  <div style={{ background:'var(--bg, rgba(0,0,0,0.3))', borderRadius:6,
                    padding:'10px 12px', textAlign:'center', border:'1px solid var(--border)' }}>
                    <div style={{ fontSize:9, color:'var(--dim)', marginBottom:4 }}>QUALITY</div>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:26,
                      fontWeight:700, color:qc }}>
                      {selected.quality_predicted.toFixed(1)}%
                    </div>
                    <div style={{ marginTop:4, height:4, background:'var(--border, rgba(255,255,255,0.1))',
                      borderRadius:2, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:selected.quality_predicted+'%',
                        background:qc, borderRadius:2, transition:'width 0.4s' }}/>
                    </div>
                  </div>
                  {/* Risk Level */}
                  <div style={{ background:'var(--bg, rgba(0,0,0,0.3))', borderRadius:6,
                    padding:'10px 12px', textAlign:'center', border:'1px solid var(--border)' }}>
                    <div style={{ fontSize:9, color:'var(--dim)', marginBottom:4 }}>RISK LEVEL</div>
                    <div style={{ fontSize:14, fontWeight:700, color:qc, marginTop:4 }}>
                      {qEmoji} {selected.risk_level_predicted}
                    </div>
                  </div>
                  {/* Hours to Spoilage */}
                  <div style={{ background:'var(--bg, rgba(0,0,0,0.3))', borderRadius:6,
                    padding:'10px 12px', textAlign:'center', border:'1px solid var(--border)' }}>
                    <div style={{ fontSize:9, color:'var(--dim)', marginBottom:4 }}>SAFE FOR</div>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:selected.hours_to_spoilage_pred <= 0 ? 12 : 18,
                      fontWeight:700,
                      color: selected.hours_to_spoilage_pred <= 0 ? 'var(--critical)'
                           : selected.hours_to_spoilage_pred < 8 ? 'var(--critical)'
                           : selected.hours_to_spoilage_pred < 24 ? 'var(--medium)' : 'var(--safe)' }}>
                      {selected.hours_to_spoilage_pred <= 0 ? 'Quality life expired' : `${selected.hours_to_spoilage_pred?.toFixed(1)}h`}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Temp + Gas summary */}
          {selected.readings_count > 1 && (
            <div style={{ marginTop:12 }}>
              <div style={{ fontSize:9, color:'var(--dim)', letterSpacing:2, marginBottom:6 }}>
                DAILY AVERAGE vs SAFE TEMP
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                <div style={{ background:'var(--bg, rgba(0,0,0,0.25))', borderRadius:6, padding:'10px 14px', border:'1px solid var(--border)' }}>
                  <div style={{ fontSize:9, color:'var(--dim)', marginBottom:4 }}>AVG TEMPERATURE</div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:24, fontWeight:700,
                    color: selected.avg_temp > (cfg.safeTemp||4)+3 ? 'var(--critical)'
                         : selected.avg_temp > (cfg.safeTemp||4) ? 'var(--high)' : 'var(--safe)' }}>
                    {selected.avg_temp}°C
                  </div>
                  <div style={{ fontSize:9, color:'var(--dim)', marginTop:2 }}>
                    Safe: ≤{cfg.safeTemp||4}°C
                    {selected.avg_temp > (cfg.safeTemp||4) && (
                      <span style={{ color:'var(--high)', marginLeft:6 }}>
                        +{(selected.avg_temp-(cfg.safeTemp||4)).toFixed(1)}°C over limit
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ background:'var(--bg, rgba(0,0,0,0.25))', borderRadius:6, padding:'10px 14px', border:'1px solid var(--border)' }}>
                  <div style={{ fontSize:9, color:'var(--dim)', marginBottom:4 }}>GAS SUMMARY</div>
                  <div style={{ fontSize:11, color:'var(--dim)', lineHeight:1.8 }}>
                    NH₃: <span style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>{selected.avg_nh3} ppm</span><br/>
                    H₂S: <span style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>{selected.avg_h2s} ppm</span><br/>
                    CO₂: <span style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>{selected.avg_co2} ppm</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="empty-state" style={{ marginTop:20 }}>
          ← Select a date to view sensor details
        </div>
      )}
    </div>
  );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────
export default function Dashboard({ shipments, selected, onSelect, onSpike, onAdd, onRemove }) {
  const [activeTab, setActiveTab] = useState('live'); // 'live' | 'history'

  const sorted = [...shipments].sort((a, b) => a.priority_rank - b.priority_rank);
  const cfg  = selected ? (PRODUCT_CONFIG[selected.product_type] || {}) : {};
  const vcfg = selected ? (VEHICLE_CONFIG[selected.vehicle_type] || {}) : {};
  const f    = selected?.features || {};
  const sensorHistory = useSensorHistory(selected?.id);

  const tempData = sensorHistory.length > 0 ? formatRealHistory(sensorHistory, cfg.safeTemp || 4) : (selected ? buildTempHistory(selected.readings, f.avg_temp_c || 5) : []);
  const qualData = selected ? genQualForecast(selected.quality_remaining, selected.hours_to_spoilage) : [];
  const qc       = selected ? (RISK_COLOR[selected.risk_level] || '#fff') : '#fff';

  const tempColor = f.avg_temp_c > (cfg.safeTemp||4)+3 ? 'var(--high)'
                  : f.avg_temp_c > (cfg.safeTemp||4)   ? 'var(--medium)'
                  : 'var(--safe)';

  // Reset to live tab when shipment changes
  useEffect(() => { setActiveTab('live'); }, [selected?.id]);

  return (
    <div className="dashboard-layout">

      {/* ── LEFT SIDEBAR ── */}
      <div className="dash-left">
        <div className="panel" style={{ height:'100%' }}>
          <div className="panel-title" style={{ justifyContent:'space-between' }}>
            <span>▶ PRIORITY QUEUE</span>
            <button className="btn btn-primary btn-sm" onClick={onAdd}>+ ADD</button>
          </div>
          <div className="ship-list">
            {sorted.map(s => (
              <ShipCard key={s.id} ship={s}
                selected={s.id === selected?.id}
                onSelect={onSelect} onRemove={onRemove} />
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT DETAIL ── */}
      <div className="dash-right">

        {/* Tab switcher — only shows when shipment selected */}
        {selected && (
          <div className="dash-tabs">
            <button
              className={`dash-tab ${activeTab==='live'?'active':''}`}
              onClick={() => setActiveTab('live')}>
              🟢 Live Monitor
            </button>
            <button
              className={`dash-tab ${activeTab==='history'?'active':''}`}
              onClick={() => setActiveTab('history')}>
              📅 Sensor History
            </button>
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {activeTab === 'history' && (
          <div className="panel">
            <div className="panel-title" style={{ justifyContent:'space-between' }}>
              <span>◈ SENSOR HISTORY — {selected?.name}</span>
              <span style={{ fontSize:9, color:'var(--dim)' }}>Daily averages · Click date to expand</span>
            </div>
            <HistoryPanel shipId={selected?.id} productType={selected?.product_type} />
          </div>
        )}

        {/* ── LIVE TAB ── */}
        {activeTab === 'live' && (<>

          {/* Row 1 */}
          <div className="detail-row1">
            {/* Quality */}
            <div className="panel">
              <div className="panel-title">◈ PRODUCT QUALITY</div>
              {selected ? (
                <div className="quality-block fade-up">
                  <div className="quality-header">
                    <div>
                      <div className="quality-big" style={{ color: qc }}>{selected.quality_remaining}%</div>
                      <div className="quality-bar-bg">
                        <div className="quality-bar-fg" style={{ width:selected.quality_remaining+'%', background:qc }}/>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:6 }}>
                        <span className={`rb rb-${selected.risk_level}`}>
                          {RISK_EMOJI[selected.risk_level]} {selected.risk_level} RISK
                        </span>
                        <span style={{ fontSize:10, color:selected.hours_to_spoilage<=0?'var(--critical)':selected.hours_to_spoilage<8?'var(--critical)':'var(--dim)' }}>
                          RSL: {selected.hours_to_spoilage <= 0 ? 'Quality life expired' : `${selected.hours_to_spoilage}h`}
                        </span>
                      </div>
                    </div>
                    <div className="product-icon-big">{cfg.icon}</div>
                  </div>
                  <div className="quality-meta">
                    <div className="meta-row"><span className="meta-k">Product</span><span className="meta-v">{cfg.label||selected.product_type}</span></div>
                    <div className="meta-row"><span className="meta-k">Quantity</span><span className="meta-v">{(selected.qty_kg||500).toLocaleString()} kg</span></div>
                    <div className="meta-row"><span className="meta-k">Vehicle</span><span className="meta-v">{vcfg.icon} {vcfg.label||selected.vehicle_type}</span></div>
                    <div className="meta-row"><span className="meta-k">Route</span><span className="meta-v">{selected.origin} → {selected.destination}</span></div>
                    <div className="meta-row"><span className="meta-k">Safe Temp</span><span className="meta-v" style={{ color:'var(--safe)' }}>≤ {cfg.safeTemp||4}°C</span></div>
                    <div className="meta-row">
                      <span className="meta-k">Risk Value</span>
                      <span className="meta-v" style={{ color:'var(--medium)' }}>
                        ₹{Math.round((selected.qty_kg||500)*(selected.value_per_kg||200)*(1-selected.quality_remaining/100)).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="meta-row" style={{ marginTop:12, padding:10,
                      background:'rgba(0,200,240,0.05)',borderRadius:6,borderLeft:'3px solid var(--accent)' }}>
                      <span className="meta-k">AI Recommendation</span>
                      <span className="meta-v" style={{ color:'var(--accent)',fontWeight:600 }}>
                        {selected.recommended_action}
                      </span>
                    </div>
                  </div>
                </div>
              ) : <div className="empty-state">Select a shipment to view details</div>}
            </div>

            {/* Sensors */}
            <div className="panel">
              <div className="panel-title" style={{ justifyContent:'space-between' }}>
                <span>◈ LIVE SENSOR DATA</span>
                {selected?.is_live && (
                  <span style={{ fontSize:9,color:'#00e676',border:'1px solid #00e676',
                    borderRadius:4,padding:'2px 6px',letterSpacing:1 }}>⬤ ESP32 LIVE</span>
                )}
              </div>
              {selected ? (
                <div className="sensor-grid fade-up">
                  <SensorCard label="Temperature"     value={(f.avg_temp_c||0).toFixed(1)}     unit="°C"  color={tempColor}/>
                  <SensorCard label="Humidity"        value={(f.humidity_percent||0).toFixed(0)} unit="%"/>
                  <SensorCard label="NH₃"            value={(f.nh3_ppm||0).toFixed(1)}          unit="ppm" color={f.nh3_ppm>6?'var(--high)':'var(--text)'}/>
                  <SensorCard label="CO₂"            value={(f.co2_ppm||0).toFixed(0)}          unit="ppm" color={f.co2_ppm>1000?'var(--high)':'var(--text)'}/>
                  <SensorCard label="H₂S"            value={(f.h2s_ppm||0).toFixed(2)}          unit="ppm" color={f.h2s_ppm>0.5?'var(--critical)':'var(--text)'}/>
                  <SensorCard label="Ethylene"        value={(f.ethylene_ppm||0).toFixed(1)}     unit="ppm" color={f.ethylene_ppm>5?'var(--high)':'var(--text)'}/>
                  <SensorCard label="Exposure"        value={(f.transport_duration_hr||0).toFixed(1)} unit="h"/>
                  <SensorCard label="Temp Deviation"  value={Math.max(0,(f.avg_temp_c||0)-(cfg.safeTemp||4)).toFixed(1)} unit="°C"
                    color={Math.max(0,(f.avg_temp_c||0)-(cfg.safeTemp||4))>3?'var(--high)':'var(--text)'}/>
                  <SensorCard label="Heat Exposure"   value={(f.temp_deviation_degree_hr||0).toFixed(1)} unit="°C·h"
                    color={f.temp_deviation_degree_hr>30?'var(--high)':'var(--text)'}/>
                  <SensorCard label="Thermal Damage"  value={(f.cumulative_damage_index||0).toFixed(2)} unit=""
                    color={f.cumulative_damage_index>1?'var(--critical)':f.cumulative_damage_index>0.4?'var(--high)':'var(--safe)'}/>
                  <SensorCard label="Remaining Shelf Life" value={selected.hours_to_spoilage <= 0 ? 'Quality life expired' : selected.hours_to_spoilage.toFixed(1)} unit={selected.hours_to_spoilage <= 0 ? '' : 'hours'}
                    color={selected.hours_to_spoilage<=0?'var(--critical)':selected.hours_to_spoilage<8?'var(--critical)':selected.hours_to_spoilage<24?'var(--medium)':'var(--safe)'}/>
                </div>
              ) : <div className="empty-state">Select a shipment</div>}
            </div>
          </div>

          {/* Row 2: Charts */}
          <div className="detail-row2">
            <div className="panel">
              <div className="panel-title" style={{ justifyContent:'space-between' }}>
                <span>▶ TEMPERATURE TREND</span>
                {selected && (
                  <button className="btn btn-danger btn-sm" onClick={() => onSpike(selected.id)}>
                    ⚡ INJECT SPIKE
                  </button>
                )}
              </div>
              {selected ? (
                <ResponsiveContainer width="100%" height={175}>
                  <AreaChart data={tempData}>
                    <defs>
                      <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#00c8f0" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#00c8f0" stopOpacity={0.02}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0f2e47"/>
                    <XAxis dataKey="time" tick={{ fill:'#3a6480',fontSize:9,fontFamily:'JetBrains Mono' }}/>
                    <YAxis tick={{ fill:'#3a6480',fontSize:9,fontFamily:'JetBrains Mono' }}/>
                    <Tooltip content={<CustomTooltip/>}/>
                    <ReferenceLine y={cfg.safeTemp||4} stroke="rgba(255,23,68,0.5)" strokeDasharray="5 4"
                      label={{ value:`Safe ${cfg.safeTemp||4}°C`,fill:'rgba(255,23,68,0.7)',fontSize:8 }}/>
                    <Area type="monotone" dataKey="temp" stroke="#00c8f0" fill="url(#tempGrad)"
                      strokeWidth={2} dot={{ r:2,fill:'#00c8f0' }} name="Temp (°C)"/>
                  </AreaChart>
                </ResponsiveContainer>
              ) : <div className="empty-state chart-empty">Select a shipment to view temperature trend</div>}
            </div>

            <div className="panel">
              <div className="panel-title">▶ QUALITY DEGRADATION FORECAST</div>
              {selected ? (
                <ResponsiveContainer width="100%" height={175}>
                  <AreaChart data={qualData}>
                    <defs>
                      <linearGradient id="qualGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={qc} stopOpacity={0.2}/>
                        <stop offset="95%" stopColor={qc} stopOpacity={0.02}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0f2e47"/>
                    <XAxis dataKey="time" tick={{ fill:'#3a6480',fontSize:9,fontFamily:'JetBrains Mono' }}/>
                    <YAxis domain={[0,100]} tick={{ fill:'#3a6480',fontSize:9,fontFamily:'JetBrains Mono' }}/>
                    <Tooltip content={<CustomTooltip/>}/>
                    <ReferenceLine y={25} stroke="rgba(255,109,0,0.4)" strokeDasharray="4 3"
                      label={{ value:'Unsafe 25%',fill:'rgba(255,109,0,0.6)',fontSize:8 }}/>
                    <Area type="monotone" dataKey="quality" stroke={qc} fill="url(#qualGrad)"
                      strokeWidth={2} dot={false} name="Quality (%)"/>
                  </AreaChart>
                </ResponsiveContainer>
              ) : <div className="empty-state chart-empty">Select a shipment to view forecast</div>}
            </div>
          </div>

          {/* Row 3 */}
          <div className="detail-row3">
            <div className="panel">
              <div className="panel-title">◈ AI RECOMMENDATIONS</div>
              {selected ? (
                <div className="action-list">
                  {(selected.actions||[]).map((a,i) => {
                    const text = typeof a==='object'?(a.action||a.priority||JSON.stringify(a)):String(a);
                    const cls = text.includes('CRITICAL')||text.includes('EMERGENCY')?'crit'
                              : text.includes('HIGH')||text.includes('⚠️')||text.includes('Expedite')?'high'
                              : text.includes('MEDIUM')||text.includes('🔶')||text.includes('Monitor')?'med':'';
                    return (
                      <div key={i} className={`action-item ${cls} slide-in`}
                        style={{ animationDelay:`${i*0.06}s` }}>{text}</div>
                    );
                  })}
                </div>
              ) : <div className="empty-state">Select a shipment</div>}
            </div>

            <div className="panel">
              <div className="panel-title">▶ DELIVERY PRIORITY TABLE</div>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr><th>#</th><th>SHIPMENT</th><th>PRODUCT</th><th>QTY</th>
                      <th>RISK</th><th>QUALITY</th><th>RSL (hours)</th><th>DIST</th></tr>
                  </thead>
                  <tbody>
                    {sorted.map(s => {
                      const rc2 = RISK_COLOR[s.risk_level]||'#fff';
                      const cfg2 = PRODUCT_CONFIG[s.product_type]||{};
                      return (
                        <tr key={s.id} onClick={() => onSelect(s.id)}
                          style={{ background:s.id===selected?.id?'rgba(0,200,240,0.04)':'' }}>
                          <td style={{ fontFamily:'var(--font-display)',fontWeight:700,
                            color:s.priority_rank===1?'var(--critical)':s.priority_rank===2?'var(--high)':'var(--dim)' }}>
                            #{s.priority_rank}
                          </td>
                          <td>
                            <div style={{ color:'var(--white)',fontSize:11 }}>{s.name}</div>
                            <div style={{ color:'var(--dim)',fontSize:9 }}>{s.origin} → {s.destination}</div>
                          </td>
                          <td>{cfg2.icon} {cfg2.label||s.product_type}</td>
                          <td style={{ fontFamily:'var(--font-display)',fontSize:11 }}>{(s.qty_kg||500).toLocaleString()}</td>
                          <td><span className={`rb rb-${s.risk_level}`}>{s.risk_level}</span></td>
                          <td style={{ fontFamily:'var(--font-display)',color:rc2,fontWeight:700 }}>{s.quality_remaining}%</td>
                          <td style={{ color:s.hours_to_spoilage<=0?'var(--critical)':s.hours_to_spoilage<8?'var(--critical)':'var(--text)',fontFamily:'var(--font-display)',fontSize:s.hours_to_spoilage<=0?10:undefined }}>
                            {s.hours_to_spoilage <= 0 ? 'Quality life expired' : `${s.hours_to_spoilage}h`}
                          </td>
                          <td style={{ color:'var(--dim)' }}>{s.distance_km}km</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>)}

      </div>
    </div>
  );
}
