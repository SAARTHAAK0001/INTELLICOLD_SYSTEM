// // // import { useState, useEffect, useRef } from 'react';
// // // import L from 'leaflet';
// // // import 'leaflet/dist/leaflet.css';
// // // import { PRODUCT_CONFIG, VEHICLE_CONFIG, CITY_GRAPH } from '../data/constants';
// // // import './RouteOptimizer.css';
// // // import RouteMap from './RouteMap';   

// // // delete L.Icon.Default.prototype._getIconUrl;
// // // L.Icon.Default.mergeOptions({
// // //   iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
// // //   iconUrl: require('leaflet/dist/images/marker-icon.png'),
// // //   shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
// // // });

// // // const OBJECTIVES = [
// // //   { value: 'balanced', label: 'Balanced (Risk + Time)' },
// // //   { value: 'fastest', label: 'Fastest Delivery' },
// // //   { value: 'safest', label: 'Safest Route (Min Exposure)' },
// // //   { value: 'economic', label: 'Most Economic' },
// // // ];

// // // const ALL_CITY_COORDS = {
// // //   "Mumbai": [19.076, 72.877], "Delhi": [28.613, 77.209],
// // //   "Pune": [18.520, 73.856], "Nashik": [19.997, 73.789],
// // //   "Bangalore": [12.971, 77.594], "Chennai": [13.083, 80.270],
// // //   "Hyderabad": [17.385, 78.486], "Kolkata": [22.572, 88.363],
// // //   "Ahmedabad": [23.022, 72.571], "Surat": [21.170, 72.831],
// // //   "Jaipur": [26.912, 75.787], "Lucknow": [26.847, 80.947],
// // //   "Kochi": [9.931, 76.267], "Bhopal": [23.259, 77.412],
// // //   "Indore": [22.719, 75.857], "Chandigarh": [30.733, 76.779],
// // //   "Patna": [25.594, 85.137], "Guwahati": [26.144, 91.736],
// // //   "Nagpur": [21.146, 79.088], "Vadodara": [22.307, 73.181],
// // //   "Aurangabad": [19.877, 75.340], "Solapur": [17.687, 75.901],
// // //   "Amritsar": [31.634, 74.872], "Ludhiana": [30.901, 75.857],
// // //   "Agra": [27.176, 78.008], "Kanpur": [26.449, 80.331],
// // //   "Haridwar": [29.945, 78.164], "Shimla": [31.104, 77.173],
// // //   "Guntur": [16.306, 80.436], "Nellore": [14.442, 79.987],
// // //   "Mehsana": [23.600, 72.369], "Banaskantha": [24.174, 72.437],
// // //   "Sabarkantha": [23.583, 73.017], "Raigad": [18.513, 73.183],
// // //   "Kolhapur": [16.705, 74.243], "Sonepat": [28.993, 77.012],
// // //   "Palwal": [28.143, 77.323], "Gurgaon": [28.459, 77.026],
// // //   "Jalandhar": [31.326, 75.576], "Kapurthala": [31.381, 75.380],
// // //   "Solan": [30.909, 77.096], "Noida": [28.535, 77.391],
// // //   "Ghaziabad": [28.669, 77.438], "Kashipur": [29.212, 78.963],
// // //   "Kota": [25.185, 75.839], "Bikaner": [28.022, 73.312],
// // //   "Jabalpur": [23.182, 79.986], "Belgaum": [15.849, 74.497],
// // //   "Coimbatore": [11.016, 76.955], "Kozhikode": [11.258, 75.780],
// // //   "Hooghly": [22.906, 88.390], "Udham Singh Nagar": [28.999, 79.515],
// // // };

// // // function getCityCoords(cityName) {
// // //   if (!cityName) return null;
// // //   if (ALL_CITY_COORDS[cityName]) return ALL_CITY_COORDS[cityName];
// // //   const key = Object.keys(ALL_CITY_COORDS).find(
// // //     k => k.toLowerCase() === cityName.toLowerCase()
// // //   );
// // //   return key ? ALL_CITY_COORDS[key] : null;
// // // }

// // // function haversineKm(lat1, lon1, lat2, lon2) {
// // //   const R = 6371;
// // //   const dLat = (lat2 - lat1) * Math.PI / 180;
// // //   const dLon = (lon2 - lon1) * Math.PI / 180;
// // //   const a = Math.sin(dLat / 2) ** 2
// // //     + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
// // //   return R * 2 * Math.asin(Math.sqrt(a));
// // // }

// // // // ── Dijkstra's Algorithm for shortest cold-hub path ────────────────────────

// // // const HUB_CITIES = [
// // //   "Nagpur", "Nashik", "Surat", "Vadodara", "Ahmedabad", "Indore", "Bhopal",
// // //   "Hyderabad", "Bangalore", "Chennai", "Kochi", "Jaipur", "Agra", "Kanpur",
// // //   "Lucknow", "Chandigarh", "Ludhiana", "Amritsar", "Kolkata", "Solapur",
// // //   "Aurangabad", "Guntur", "Nellore", "Mehsana", "Banaskantha", "Gurgaon",
// // //   "Sonepat", "Noida", "Haridwar", "Shimla", "Kota", "Jabalpur", "Coimbatore",
// // //   "Kozhikode", "Hooghly", "Guwahati", "Patna", "Belgaum", "Raigad", "Kolhapur",
// // // ];

// // // /**
// // //  * Dijkstra's shortest path from origin → destination
// // //  * through any hubs that lie within a trimmed bounding box.
// // //  * Returns an array of cold-hub city names along the optimal path (excl. origin & dest).
// // //  */
// // // function findNearestHubs(originName, destName, maxHubs = 2) {
// // //   const oC = getCityCoords(originName);
// // //   const dC = getCityCoords(destName);
// // //   if (!oC || !dC) return [];

// // //   const [oLat, oLng] = oC;
// // //   const [dLat, dLng] = dC;
// // //   const straightDist = haversineKm(oLat, oLng, dLat, dLng);

// // //   // ── Build graph nodes: origin + candidate hubs within bounding box + dest ──
// // //   const bbox = {
// // //     minLat: Math.min(oLat, dLat) - 4,
// // //     maxLat: Math.max(oLat, dLat) + 4,
// // //     minLng: Math.min(oLng, dLng) - 4,
// // //     maxLng: Math.max(oLng, dLng) + 4,
// // //   };

// // //   // Filter hubs inside the bounding box and with acceptable deviation
// // //   const candidates = HUB_CITIES.filter(city => {
// // //     if (city === originName || city === destName) return false;
// // //     const c = getCityCoords(city);
// // //     if (!c) return false;
// // //     const [cLat, cLng] = c;
// // //     if (cLat < bbox.minLat || cLat > bbox.maxLat) return false;
// // //     if (cLng < bbox.minLng || cLng > bbox.maxLng) return false;
// // //     // Reject hubs that add more than 60% extra distance
// // //     const deviation = haversineKm(oLat, oLng, cLat, cLng) + haversineKm(cLat, cLng, dLat, dLng);
// // //     return deviation < straightDist * 1.6;
// // //   });

// // //   if (candidates.length === 0) return [];

// // //   // ── Full graph of all nodes: origin, each candidate hub, destination ──
// // //   const nodes = [originName, ...candidates, destName];

// // //   // ── Dijkstra's Algorithm ──────────────────────────────────────────────────
// // //   // State: current city, set of hubs visited so far (bitmask), accumulated distance
// // //   // We want the path: origin → (1 or 2 hubs, in order) → dest
// // //   // Strategy: run Dijkstra over (city × hubsVisited) state space

// // //   const hubIndex = {};
// // //   candidates.forEach((city, i) => { hubIndex[city] = i; });
// // //   const numHubs = candidates.length;
// // //   const TARGET_MASK = (1 << Math.min(maxHubs, numHubs)) - 1; // We want to visit maxHubs hubs

// // //   // dist[city][mask] = shortest distance to reach city having visited hubs in mask
// // //   const INF = Infinity;
// // //   const distMap = {};
// // //   const prevMap = {};
// // //   nodes.forEach(n => {
// // //     distMap[n] = {};
// // //     prevMap[n] = {};
// // //   });

// // //   distMap[originName][0] = 0;

// // //   // Min-heap priority queue: [distance, cityName, hubMask, path]
// // //   // Simulated with a sorted array (sufficient for this scale, ~50 nodes)
// // //   const pq = [[0, originName, 0, [originName]]];

// // //   while (pq.length > 0) {
// // //     // Pop the minimum-distance entry
// // //     pq.sort((a, b) => a[0] - b[0]);
// // //     const [curDist, curCity, curMask, curPath] = pq.shift();

// // //     // If we reached destination and visited required hubs, record result
// // //     if (curCity === destName) {
// // //       // Extract only the hub waypoints from the path
// // //       const hubsOnPath = curPath.filter(c => c !== originName && c !== destName);
// // //       return hubsOnPath.slice(0, maxHubs);
// // //     }

// // //     // Skip if we already found a better way to this (city, mask) state
// // //     const bestDist = distMap[curCity][curMask];
// // //     if (bestDist !== undefined && curDist > bestDist) continue;

// // //     // Explore neighbours
// // //     for (const nextCity of nodes) {
// // //       if (nextCity === curCity) continue;
// // //       // Don't revisit already-visited hubs (except dest)
// // //       if (nextCity !== destName && curPath.includes(nextCity)) continue;

// // //       const nextCoords = getCityCoords(nextCity);
// // //       const curCoords = getCityCoords(curCity);
// // //       if (!nextCoords || !curCoords) continue;

// // //       const edgeDist = haversineKm(curCoords[0], curCoords[1], nextCoords[0], nextCoords[1]);
// // //       let nextMask = curMask;

// // //       // If nextCity is a hub, mark it visited in mask
// // //       if (hubIndex[nextCity] !== undefined) {
// // //         nextMask = curMask | (1 << hubIndex[nextCity]);
// // //       }

// // //       const newDist = curDist + edgeDist;
// // //       const prevBest = distMap[nextCity][nextMask];

// // //       // For destination, only allow if we have visited at least 1 hub
// // //       if (nextCity === destName && nextMask === 0) continue;

// // //       if (prevBest === undefined || newDist < prevBest) {
// // //         distMap[nextCity][nextMask] = newDist;
// // //         pq.push([newDist, nextCity, nextMask, [...curPath, nextCity]]);
// // //       }
// // //     }
// // //   }

// // //   // Fallback: if Dijkstra yields no hub path, pick the single closest hub
// // //   const ranked = candidates
// // //     .map(city => {
// // //       const c = getCityCoords(city);
// // //       const d = haversineKm(oLat, oLng, c[0], c[1]) + haversineKm(c[0], c[1], dLat, dLng);
// // //       return { city, d };
// // //     })
// // //     .sort((a, b) => a.d - b.d);
// // //   return ranked.slice(0, maxHubs).map(x => x.city);
// // // }

// // // function buildRoutes(ship, vehicle) {
// // //   const vCfg = VEHICLE_CONFIG[vehicle] || VEHICLE_CONFIG['reefer_truck'];
// // //   const speed = vCfg.speedKmh || 60;
// // //   const riskMult = vCfg.riskMult || 1;
// // //   const dist = ship.distance_km;
// // //   const baseHrs = dist / speed;
// // //   const hubs = findNearestHubs(ship.origin, ship.destination, 2);
// // //   const riskBase = ship.risk_index * 25;

// // //   return [
// // //     {
// // //       id: 'express', name: 'EXPRESS ROUTE', tag: 'FASTEST', color: '#00c8f0',
// // //       stops: [
// // //         { name: ship.origin, type: 'origin', detail: 'Immediate departure · No stops · Highway priority' },
// // //         { name: ship.destination, type: 'dest', detail: 'Fastest possible arrival' },
// // //       ],
// // //       dist: Math.round(dist * 0.93), hrs: baseHrs * 0.78,
// // //       riskScore: Math.round(riskBase * riskMult * 1.1),
// // //       qualitySaved: Math.round(14 + ship.risk_index * 6),
// // //       costSaving: `+₹${Math.round(dist * 8)} fuel surcharge`,
// // //     },
// // //     {
// // //       id: 'cold_hub', name: 'COLD HUB ROUTE', tag: 'SAFEST', color: '#ffca28',
// // //       stops: [
// // //         { name: ship.origin, type: 'origin', detail: 'Departure with full pre-cooling protocol' },
// // //         ...hubs.map((h, i) => ({
// // //           name: h, type: 'waypoint',
// // //           detail: i === 0
// // //             ? '🏭 Govt. Approved Cold Chain Hub · Re-icing · Quality inspection'
// // //             : '🏭 Secondary Cold Hub · Temperature audit · Driver handover',
// // //         })),
// // //         { name: ship.destination, type: 'dest', detail: 'Guaranteed quality delivery · Recipient present' },
// // //       ],
// // //       dist: Math.round(dist * 1.14), hrs: baseHrs * 1.22,
// // //       riskScore: Math.round(riskBase * riskMult * 0.55),
// // //       qualitySaved: Math.round(20 + ship.risk_index * 7),
// // //       costSaving: `-₹${Math.round((ship.qty_kg || 500) * (ship.value_per_kg || 200) * 0.12)} spoilage prevention`,
// // //     },
// // //   ];
// // // }

// // // function StopNode({ stop, isLast }) {
// // //   return (
// // //     <div className="route-stop">
// // //       <div className="stop-spine">
// // //         <div className={`stop-dot ${stop.type}`} />
// // //         {!isLast && <div className="stop-line" />}
// // //       </div>
// // //       <div className="stop-body">
// // //         <div className="stop-name">{stop.name}</div>
// // //         <div className="stop-detail">{stop.detail}</div>
// // //         {stop.type === 'waypoint' && <span className="rb rb-Medium" style={{ fontSize: 8, marginTop: 4, display: 'inline-block' }}>COLD HUB</span>}
// // //         {stop.type === 'origin' && <span className="rb rb-Low" style={{ fontSize: 8, marginTop: 4, display: 'inline-block' }}>ORIGIN</span>}
// // //         {stop.type === 'dest' && <span className="rb rb-High" style={{ fontSize: 8, marginTop: 4, display: 'inline-block', background: 'rgba(0,200,240,0.1)', color: 'var(--accent)', borderColor: 'var(--accent)' }}>DESTINATION</span>}
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // export default function RouteOptimizer({ shipments, defaultShipId }) {
// // //   const [shipId, setShipId] = useState(defaultShipId || '');
// // //   const [objective, setObjective] = useState('balanced');
// // //   const [vehicle, setVehicle] = useState('reefer_truck');
// // //   const [maxStops, setMaxStops] = useState(2);
// // //   const [selected, setSelected] = useState(0);
// // //   const [routes, setRoutes] = useState([]);
// // //   const [mapKey, setMapKey] = useState(0);

// // //   const mapContainerRef = useRef(null);
// // //   const mapInstanceRef = useRef(null);

// // //   const ship = shipments.find(s => s.id === shipId);
// // //   const activeRoute = routes[selected];
// // //   const cfg = ship ? (PRODUCT_CONFIG[ship.product_type] || {}) : {};

// // //   useEffect(() => { if (defaultShipId) setShipId(defaultShipId); }, [defaultShipId]);

// // //   useEffect(() => {
// // //     if (!ship) return;
// // //     setVehicle(ship.vehicle_type || 'reefer_truck');
// // //     const r = buildRoutes(ship, vehicle);
// // //     const isCritical = ship.risk_level === 'Critical' || ship.hours_to_spoilage < 12;
// // //     const isHigh = !isCritical && (ship.risk_level === 'High' || ship.quality_remaining < 40);
// // //     const defaultIdx = (isCritical || isHigh) ? 1 : 0;
// // //     setRoutes(r);
// // //     setSelected(defaultIdx);
// // //     setMapKey(k => k + 1);
// // //   }, [ship?.id, objective, vehicle, maxStops]);

// // //   useEffect(() => { setMapKey(k => k + 1); }, [selected]);

// // //   // ── MAP ──────────────────────────────────────────────────────
// // //   useEffect(() => {
// // //     if (!mapContainerRef.current || !activeRoute || !ship) return;

// // //     // Destroy old instance
// // //     if (mapInstanceRef.current) {
// // //       try { mapInstanceRef.current.off(); mapInstanceRef.current.remove(); } catch (_) { }
// // //       mapInstanceRef.current = null;
// // //     }
// // //     if (mapContainerRef.current._leaflet_id) {
// // //       delete mapContainerRef.current._leaflet_id;
// // //     }

// // //     const timer = setTimeout(() => {
// // //       try {
// // //         const map = L.map(mapContainerRef.current, { center: [20.5937, 78.9629], zoom: 5, zoomControl: true });
// // //         L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
// // //           attribution: '© OpenStreetMap contributors', maxZoom: 18,
// // //         }).addTo(map);
// // //         mapInstanceRef.current = map;

// // //         const RISK_COLORS = { Low: '#00e676', Medium: '#ffca28', High: '#ff6d00', Critical: '#ff1744' };
// // //         const lineColor = RISK_COLORS[ship.risk_level] || '#00c8f0';

// // //         const coords = [];
// // //         activeRoute.stops.forEach(stop => {
// // //           const c = getCityCoords(stop.name);
// // //           if (!c) { console.warn('No coords for:', stop.name); return; }
// // //           coords.push(c);

// // //           const fillColor = stop.type === 'origin' ? '#00e676'
// // //             : stop.type === 'dest' ? '#00c8f0' : '#ffca28';

// // //           L.circleMarker(c, {
// // //             radius: stop.type === 'waypoint' ? 9 : 12,
// // //             fillColor, color: '#fff', weight: 2.5, opacity: 1, fillOpacity: 0.95,
// // //           }).addTo(map).bindPopup(
// // //             `<b>${stop.name}</b><br/>` +
// // //             (stop.type === 'waypoint' ? '🏭 Govt. Approved Cold Chain Hub' : stop.type === 'origin' ? '🟢 Origin' : '🔵 Destination') +
// // //             `<br/><small>${stop.detail}</small>`
// // //           );
// // //         });

// // //         if (coords.length >= 2) {
// // //           L.polyline(coords, { color: lineColor, weight: 5, opacity: 0.85 }).addTo(map);

// // //           // Distance labels
// // //           for (let i = 0; i < coords.length - 1; i++) {
// // //             const p1 = coords[i], p2 = coords[i + 1];
// // //             const dist = Math.round(haversineKm(p1[0], p1[1], p2[0], p2[1]));
// // //             L.marker([(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], {
// // //               icon: L.divIcon({
// // //                 className: '',
// // //                 html: `<div style="background:rgba(0,0,0,0.75);color:#fff;padding:2px 7px;border-radius:4px;font-size:10px;font-weight:600;border:1px solid ${lineColor};white-space:nowrap;pointer-events:none;">${dist} km</div>`,
// // //                 iconSize: [70, 22], iconAnchor: [35, 11],
// // //               }),
// // //             }).addTo(map);
// // //           }

// // //           map.fitBounds(L.latLngBounds(coords), { padding: [50, 50] });

// // //           const loc = ship?.current_location;
// // //           if (loc && loc.lat && loc.lng) {
// // //             const truckIcon = L.divIcon({
// // //               className: '',
// // //               html: `<div style="font-size:26px;filter:drop-shadow(0 0 8px #00c8f0);">🚛</div>`,
// // //               iconSize: [32, 32], iconAnchor: [16, 16],
// // //             });
// // //             L.marker([loc.lat, loc.lng], { icon: truckIcon })
// // //               .addTo(map)
// // //               .bindPopup(`<b>🚛 Live Truck</b><br/>
// // //                 Lat: ${loc.lat.toFixed(5)}<br/>
// // //                 Lng: ${loc.lng.toFixed(5)}<br/>
// // //                   <span style="color:${loc.is_live ? '#00e676' : '#ffca28'}">
// // //                     ${loc.is_live ? '● GPS Active' : `● ${loc.age_seconds}s ago`}
// // //                   </span>`);
// // //               }
// // //           setTimeout(() => { if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize(); }, 300);
// // //         }
// // //       } catch (err) { console.error('Map error:', err); }
// // //     }, 150);

// // //     return () => {
// // //       clearTimeout(timer);
// // //       if (mapInstanceRef.current) {
// // //         try { mapInstanceRef.current.off(); mapInstanceRef.current.remove(); } catch (_) { }
// // //         mapInstanceRef.current = null;
// // //       }
// // //     };
// // //   }, [mapKey]);

// // //   // ── ML BANNER ────────────────────────────────────────────────
// // //   let mlBanner = null;
// // //   if (ship) {
// // //     const isCritical = ship.risk_level === 'Critical' || ship.hours_to_spoilage < 12;
// // //     const isHigh = !isCritical && (ship.risk_level === 'High' || ship.quality_remaining < 40);
// // //     const isMedium = !isCritical && !isHigh && ship.risk_level === 'Medium';
// // //     if (isCritical)
// // //       mlBanner = <div className="route-alert" style={{ background: 'rgba(255,23,68,0.15)', borderColor: 'rgba(255,23,68,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--critical)', fontWeight: 700 }}>🚨 ML MODEL: Critical risk — Cold Chain Hub route auto-selected.</div></div>;
// // //     else if (isHigh)
// // //       mlBanner = <div className="route-alert" style={{ background: 'rgba(255,109,0,0.15)', borderColor: 'rgba(255,109,0,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--high)', fontWeight: 700 }}>⚠️ ML MODEL: High risk — Cold Chain Hub route recommended.</div></div>;
// // //     else if (isMedium)
// // //       mlBanner = <div className="route-alert" style={{ background: 'rgba(255,202,40,0.15)', borderColor: 'rgba(255,202,40,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--medium)', fontWeight: 700 }}>🔶 ML MODEL: Medium risk — Express route auto-selected.</div></div>;
// // //     else
// // //       mlBanner = <div className="route-alert" style={{ background: 'rgba(0,230,118,0.15)', borderColor: 'rgba(0,230,118,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--safe)', fontWeight: 700 }}>✅ ML MODEL: Low risk — Express route selected for fastest delivery.</div></div>;
// // //   }

// // //   return (
// // //     <div className="route-layout">
// // //       <div className="panel route-controls-panel">
// // //         <div className="panel-title">◈ ROUTE OPTIMIZATION ENGINE</div>
// // //         <div className="route-controls">
// // //           <div>
// // //             <label className="form-label">SHIPMENT</label>
// // //             <select className="form-select" value={shipId} onChange={e => setShipId(e.target.value)}>
// // //               <option value="">Select shipment...</option>
// // //               {shipments.map(s => (
// // //                 <option key={s.id} value={s.id}>
// // //                   {PRODUCT_CONFIG[s.product_type]?.icon} {s.name} ({s.origin} → {s.destination})
// // //                 </option>
// // //               ))}
// // //             </select>
// // //           </div>
// // //           <div>
// // //             <label className="form-label">OPTIMIZE FOR</label>
// // //             <select className="form-select" value={objective} onChange={e => setObjective(e.target.value)}>
// // //               {OBJECTIVES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
// // //             </select>
// // //           </div>
// // //           <div>
// // //             <label className="form-label">VEHICLE</label>
// // //             <select className="form-select" value={vehicle} onChange={e => setVehicle(e.target.value)}>
// // //               {Object.entries(VEHICLE_CONFIG).map(([k, v]) => (
// // //                 <option key={k} value={k}>{v.icon} {v.label}</option>
// // //               ))}
// // //             </select>
// // //           </div>
// // //           <div>
// // //             <label className="form-label">MAX STOPS</label>
// // //             <input className="form-input" type="number" value={maxStops} min={0} max={5}
// // //               onChange={e => setMaxStops(parseInt(e.target.value) || 0)} style={{ width: 80 }} />
// // //           </div>
// // //         </div>
// // //         {ship && (
// // //           <div className="ship-context-bar">
// // //             <span>{cfg.icon} <strong style={{ color: 'var(--white)' }}>{ship.name}</strong></span>
// // //             <span>{ship.qty_kg?.toLocaleString()} kg · {ship.distance_km}km</span>
// // //             <span className={`rb rb-${ship.risk_level}`}>{ship.risk_level} Risk</span>
// // //             <span style={{ color: 'var(--text-secondary)' }}>Quality: {ship.quality_remaining}% · {ship.hours_to_spoilage}h safe</span>
// // //           </div>
// // //         )}
// // //       </div>

// // //       {mlBanner}

// // //       {!ship ? (
// // //         <div className="panel" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--dim)' }}>
// // //           Select a shipment above to generate optimized routes
// // //         </div>
// // //       ) : (
// // //         <div className="route-main">
// // //           <div className="left-column">
// // //             <div className="panel route-map-panel">
// // //               <div className="panel-title" style={{ justifyContent: 'space-between' }}>
// // //                 <span>▶ SELECTED ROUTE — {activeRoute?.tag}</span>
// // //                 <span style={{ color: 'var(--dim)', fontSize: 9 }}>{activeRoute?.stops.length} stops · {activeRoute?.dist}km</span>
// // //               </div>
// // //               {activeRoute && (
// // //                 <div className="route-viz">
// // //                   {activeRoute.stops.map((stop, i) => (
// // //                     <StopNode key={i} stop={stop} isLast={i === activeRoute.stops.length - 1} />
// // //                   ))}
// // //                 </div>
// // //               )}
// // //               {activeRoute && (
// // //                 <div className="route-stats">
// // //                   {[
// // //                     { label: 'DISTANCE', val: activeRoute.dist + 'km', color: 'var(--accent)' },
// // //                     { label: 'ETA', val: activeRoute.hrs.toFixed(1) + 'h', color: 'var(--text-primary)' },
// // //                     { label: 'RISK SCORE', val: activeRoute.riskScore + '/100', color: activeRoute.riskScore > 60 ? 'var(--critical)' : activeRoute.riskScore > 35 ? 'var(--high)' : 'var(--safe)' },
// // //                     { label: 'QUALITY SAVED', val: '+' + activeRoute.qualitySaved + '%', color: 'var(--safe)' },
// // //                   ].map((s, i) => (
// // //                     <div className="rstat" key={i}>
// // //                       <div className="rstat-val" style={{ color: s.color }}>{s.val}</div>
// // //                       <div className="rstat-label">{s.label}</div>
// // //                     </div>
// // //                   ))}
// // //                 </div>
// // //               )}
// // //             </div>

// // //             <div className="panel alt-panel">
// // //               <div className="panel-title">▶ ROUTE ALTERNATIVES</div>
// // //               <div className="alt-list">
// // //                 {routes.map((r, i) => (
// // //                   <div key={r.id} className={`alt-card ${selected === i ? 'active' : ''}`} onClick={() => setSelected(i)}>
// // //                     <div className="alt-card-dot" style={{ backgroundColor: r.color }} />
// // //                     <div className="alt-card-body">
// // //                       <div className="alt-card-name">{r.name} <span className="alt-tag">[{r.tag}]</span></div>
// // //                       <div className="alt-card-meta">{r.dist}km · {r.hrs.toFixed(1)}h · {r.stops.length} stops</div>
// // //                       <div className="alt-card-meta" style={{ color: 'var(--dim)', fontSize: 9 }}>{r.costSaving}</div>
// // //                     </div>
// // //                     <div className="alt-card-right">
// // //                       <div style={{ fontFamily: 'var(--font-display)', color: r.color, fontSize: 18, fontWeight: 700 }}>+{r.qualitySaved}%</div>
// // //                       <div style={{ fontSize: 9, color: 'var(--dim)' }}>quality saved</div>
// // //                       <div style={{ fontSize: 9, color: r.riskScore > 60 ? 'var(--critical)' : 'var(--safe)', marginTop: 3 }}>Risk: {r.riskScore}/100</div>
// // //                     </div>
// // //                   </div>
// // //                 ))}
// // //               </div>
// // //               {ship && ship.risk_index >= 2 && (
// // //                 <div className="route-alert">
// // //                   <div style={{ color: 'var(--critical)', fontWeight: 700, marginBottom: 6 }}>⚡ HIGH URGENCY DETECTED</div>
// // //                   <div style={{ fontSize: 11, lineHeight: 1.6 }}>
// // //                     {ship.quality_remaining}% quality · only {ship.hours_to_spoilage}h safe window.
// // //                     <strong style={{ color: 'var(--white)' }}> COLD CHAIN HUB ROUTE recommended.</strong>
// // //                     {' '}Estimated ₹{Math.round((ship.qty_kg || 500) * (ship.value_per_kg || 200) * 0.18).toLocaleString('en-IN')} value saved.
// // //                   </div>
// // //                 </div>
// // //               )}
// // //             </div>
// // //           </div>

// // //           <div className="right-column">
// // //             <div className="panel" style={{ padding: 0, overflow: 'hidden', borderRadius: 10 }}>
// // //               <div
// // //                 key={mapKey}
// // //                 ref={mapContainerRef}
// // //                 style={{ height: '520px', width: '100%', borderRadius: 10 }}
// // //               />

// // //             </div>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // }

// // import { useState, useEffect, useRef } from 'react';
// // import L from 'leaflet';
// // import 'leaflet/dist/leaflet.css';
// // import { PRODUCT_CONFIG, VEHICLE_CONFIG, CITY_GRAPH } from '../data/constants';
// // import './RouteOptimizer.css';

// // delete L.Icon.Default.prototype._getIconUrl;
// // L.Icon.Default.mergeOptions({
// //   iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
// //   iconUrl: require('leaflet/dist/images/marker-icon.png'),
// //   shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
// // });

// // const OBJECTIVES = [
// //   { value: 'balanced', label: 'Balanced (Risk + Time)' },
// //   { value: 'fastest',  label: 'Fastest Delivery' },
// //   { value: 'safest',   label: 'Safest Route (Min Exposure)' },
// //   { value: 'economic', label: 'Most Economic' },
// // ];

// // const ALL_CITY_COORDS = {
// //   "Mumbai":[19.076,72.877],"Delhi":[28.613,77.209],
// //   "Pune":[18.520,73.856],"Nashik":[19.997,73.789],
// //   "Bangalore":[12.971,77.594],"Chennai":[13.083,80.270],
// //   "Hyderabad":[17.385,78.486],"Kolkata":[22.572,88.363],
// //   "Ahmedabad":[23.022,72.571],"Surat":[21.170,72.831],
// //   "Jaipur":[26.912,75.787],"Lucknow":[26.847,80.947],
// //   "Kochi":[9.931,76.267],"Bhopal":[23.259,77.412],
// //   "Indore":[22.719,75.857],"Chandigarh":[30.733,76.779],
// //   "Patna":[25.594,85.137],"Guwahati":[26.144,91.736],
// //   "Nagpur":[21.146,79.088],"Vadodara":[22.307,73.181],
// //   "Aurangabad":[19.877,75.340],"Solapur":[17.687,75.901],
// //   "Amritsar":[31.634,74.872],"Ludhiana":[30.901,75.857],
// //   "Agra":[27.176,78.008],"Kanpur":[26.449,80.331],
// //   "Haridwar":[29.945,78.164],"Shimla":[31.104,77.173],
// //   "Nagpur":[21.146,79.088],"Belgaum":[15.849,74.497],
// //   "Coimbatore":[11.016,76.955],"Kozhikode":[11.258,75.780],
// // };

// // function getCityCoords(cityName) {
// //   if (!cityName) return null;
// //   if (ALL_CITY_COORDS[cityName]) return ALL_CITY_COORDS[cityName];
// //   const key = Object.keys(ALL_CITY_COORDS).find(
// //     k => k.toLowerCase() === cityName.toLowerCase()
// //   );
// //   return key ? ALL_CITY_COORDS[key] : null;
// // }

// // function haversineKm(lat1, lon1, lat2, lon2) {
// //   const R = 6371;
// //   const dLat = (lat2-lat1)*Math.PI/180;
// //   const dLon = (lon2-lon1)*Math.PI/180;
// //   const a = Math.sin(dLat/2)**2
// //     + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
// //   return R*2*Math.asin(Math.sqrt(a));
// // }

// // const HUB_CITIES = [
// //   "Nagpur","Nashik","Surat","Vadodara","Ahmedabad","Indore","Bhopal",
// //   "Hyderabad","Bangalore","Chennai","Kochi","Jaipur","Agra","Kanpur",
// //   "Lucknow","Chandigarh","Ludhiana","Amritsar","Kolkata","Solapur",
// //   "Aurangabad","Belgaum","Coimbatore","Kozhikode",
// // ];

// // function findNearestHubs(originName, destName, maxHubs=2) {
// //   const oC = getCityCoords(originName);
// //   const dC = getCityCoords(destName);
// //   if (!oC || !dC) return [];
// //   const [oLat,oLng]=oC, [dLat,dLng]=dC;
// //   const straightDist = haversineKm(oLat,oLng,dLat,dLng);
// //   const bbox = {
// //     minLat:Math.min(oLat,dLat)-4, maxLat:Math.max(oLat,dLat)+4,
// //     minLng:Math.min(oLng,dLng)-4, maxLng:Math.max(oLng,dLng)+4,
// //   };
// //   const candidates = HUB_CITIES.filter(city => {
// //     if (city===originName||city===destName) return false;
// //     const c=getCityCoords(city); if (!c) return false;
// //     const [cLat,cLng]=c;
// //     if (cLat<bbox.minLat||cLat>bbox.maxLat||cLng<bbox.minLng||cLng>bbox.maxLng) return false;
// //     return haversineKm(oLat,oLng,cLat,cLng)+haversineKm(cLat,cLng,dLat,dLng) < straightDist*1.6;
// //   });
// //   if (!candidates.length) return [];
// //   const ranked = candidates.map(city => {
// //     const c=getCityCoords(city);
// //     return {city, d:haversineKm(oLat,oLng,c[0],c[1])+haversineKm(c[0],c[1],dLat,dLng)};
// //   }).sort((a,b)=>a.d-b.d);
// //   return ranked.slice(0,maxHubs).map(x=>x.city);
// // }

// // function buildRoutes(ship, vehicle) {
// //   const vCfg = VEHICLE_CONFIG[vehicle]||VEHICLE_CONFIG['reefer_truck'];
// //   const speed = vCfg.speedKmh||60, riskMult=vCfg.riskMult||1;
// //   const dist=ship.distance_km, baseHrs=dist/speed;
// //   const hubs=findNearestHubs(ship.origin,ship.destination,2);
// //   const riskBase=ship.risk_index*25;
// //   return [
// //     {
// //       id:'express',name:'EXPRESS ROUTE',tag:'FASTEST',color:'#00c8f0',
// //       stops:[
// //         {name:ship.origin,type:'origin',detail:'Immediate departure · No stops · Highway priority'},
// //         {name:ship.destination,type:'dest',detail:'Fastest possible arrival'},
// //       ],
// //       dist:Math.round(dist*0.93),hrs:baseHrs*0.78,
// //       riskScore:Math.round(riskBase*riskMult*1.1),
// //       qualitySaved:Math.round(14+ship.risk_index*6),
// //       costSaving:`+₹${Math.round(dist*8)} fuel surcharge`,
// //     },
// //     {
// //       id:'cold_hub',name:'COLD HUB ROUTE',tag:'SAFEST',color:'#ffca28',
// //       stops:[
// //         {name:ship.origin,type:'origin',detail:'Departure with full pre-cooling protocol'},
// //         ...hubs.map((h,i)=>({
// //           name:h,type:'waypoint',
// //           detail:i===0?'🏭 Govt. Approved Cold Chain Hub · Re-icing · Quality inspection'
// //                       :'🏭 Secondary Cold Hub · Temperature audit · Driver handover',
// //         })),
// //         {name:ship.destination,type:'dest',detail:'Guaranteed quality delivery · Recipient present'},
// //       ],
// //       dist:Math.round(dist*1.14),hrs:baseHrs*1.22,
// //       riskScore:Math.round(riskBase*riskMult*0.55),
// //       qualitySaved:Math.round(20+ship.risk_index*7),
// //       costSaving:`-₹${Math.round((ship.qty_kg||500)*(ship.value_per_kg||200)*0.12)} spoilage prevention`,
// //     },
// //   ];
// // }

// // function StopNode({ stop, isLast }) {
// //   return (
// //     <div className="route-stop">
// //       <div className="stop-spine">
// //         <div className={`stop-dot ${stop.type}`}/>
// //         {!isLast && <div className="stop-line"/>}
// //       </div>
// //       <div className="stop-body">
// //         <div className="stop-name">{stop.name}</div>
// //         <div className="stop-detail">{stop.detail}</div>
// //         {stop.type==='waypoint' && <span className="rb rb-Medium" style={{fontSize:8,marginTop:4,display:'inline-block'}}>COLD HUB</span>}
// //         {stop.type==='origin'   && <span className="rb rb-Low"    style={{fontSize:8,marginTop:4,display:'inline-block'}}>ORIGIN</span>}
// //         {stop.type==='dest'     && <span className="rb rb-High"   style={{fontSize:8,marginTop:4,display:'inline-block',background:'rgba(0,200,240,0.1)',color:'var(--accent)',borderColor:'var(--accent)'}}>DESTINATION</span>}
// //       </div>
// //     </div>
// //   );
// // }

// // // ── TRACKING STATUS BADGE ─────────────────────────────────────
// // function TrackingBadge({ gpsAge, isLive, accuracy }) {
// //   if (!gpsAge && gpsAge !== 0) return (
// //     <div style={{display:'flex',alignItems:'center',gap:8,padding:'8px 14px',
// //       background:'rgba(0,0,0,0.3)',borderRadius:8,border:'1px solid rgba(255,255,255,0.1)',
// //       fontSize:11,color:'#8ba8c4',marginBottom:10}}>
// //       <span style={{width:8,height:8,borderRadius:'50%',background:'#8ba8c4',display:'inline-block'}}/>
// //       No GPS — open track.html on phone to start tracking
// //     </div>
// //   );
// //   return (
// //     <div style={{display:'flex',alignItems:'center',gap:8,padding:'8px 14px',
// //       background:isLive?'rgba(0,230,118,0.1)':'rgba(255,202,40,0.1)',
// //       borderRadius:8,border:`1px solid ${isLive?'rgba(0,230,118,0.3)':'rgba(255,202,40,0.3)'}`,
// //       fontSize:11,color:isLive?'#00e676':'#ffca28',marginBottom:10,fontWeight:600}}>
// //       <span style={{width:8,height:8,borderRadius:'50%',
// //         background:isLive?'#00e676':'#ffca28',display:'inline-block',
// //         boxShadow:isLive?'0 0 6px #00e676':'0 0 6px #ffca28'}}/>
// //       {isLive
// //         ? `🚛 LIVE GPS TRACKING · ±${Math.round(accuracy||0)}m accuracy · Updated ${Math.round(gpsAge)}s ago`
// //         : `🟡 GPS signal · Last update ${Math.round(gpsAge)}s ago`}
// //     </div>
// //   );
// // }

// // export default function RouteOptimizer({ shipments, defaultShipId }) {
// //   const [shipId,    setShipId]    = useState(defaultShipId||'');
// //   const [objective, setObjective] = useState('balanced');
// //   const [vehicle,   setVehicle]   = useState('reefer_truck');
// //   const [maxStops,  setMaxStops]  = useState(2);
// //   const [selected,  setSelected]  = useState(0);
// //   const [routes,    setRoutes]    = useState([]);
// //   const [mapKey,    setMapKey]    = useState(0);
// //   const [reached,   setReached]   = useState(false);  // destination reached
// //   const [coveredKm, setCoveredKm] = useState(0);      // km covered so far

// //   const mapContainerRef = useRef(null);
// //   const mapInstanceRef  = useRef(null);
// //   const truckMarkerRef  = useRef(null);  // live truck marker ref
// //   const coveredLineRef  = useRef(null);  // green "covered" polyline ref

// //   const ship        = shipments.find(s => s.id === shipId);
// //   const activeRoute = routes[selected];
// //   const cfg         = ship ? (PRODUCT_CONFIG[ship.product_type]||{}) : {};
// //   const gpsLoc      = ship?.current_location;

// //   useEffect(() => { if (defaultShipId) setShipId(defaultShipId); }, [defaultShipId]);

// //   useEffect(() => {
// //     if (!ship) return;
// //     setVehicle(ship.vehicle_type||'reefer_truck');
// //     const r = buildRoutes(ship, vehicle);
// //     const isCritical = ship.risk_level==='Critical'||ship.hours_to_spoilage<12;
// //     const isHigh = !isCritical&&(ship.risk_level==='High'||ship.quality_remaining<40);
// //     setRoutes(r);
// //     setSelected((isCritical||isHigh)?1:0);
// //     setMapKey(k=>k+1);
// //     setReached(false);
// //     setCoveredKm(0);
// //   }, [ship?.id, objective, vehicle, maxStops]);

// //   useEffect(() => { setMapKey(k=>k+1); }, [selected]);

// //   // ── UPDATE TRUCK POSITION when GPS changes (without rebuilding map) ──
// //   useEffect(() => {
// //     if (!mapInstanceRef.current || !gpsLoc?.lat || !gpsLoc?.lng || !activeRoute) return;

// //     const map = mapInstanceRef.current;
// //     const truckPos = [gpsLoc.lat, gpsLoc.lng];

// //     // ── Move or create truck marker ──
// //     if (truckMarkerRef.current) {
// //       truckMarkerRef.current.setLatLng(truckPos);
// //     } else {
// //       const truckIcon = L.divIcon({
// //         className:'',
// //         html:`<div style="font-size:28px;filter:drop-shadow(0 0 8px #00c8f0);
// //           animation:truckGlow 1.5s infinite alternate;">🚛</div>
// //           <style>@keyframes truckGlow{from{filter:drop-shadow(0 0 4px #00c8f0);}
// //           to{filter:drop-shadow(0 0 12px #00c8f0);}}</style>`,
// //         iconSize:[32,32], iconAnchor:[16,16],
// //       });
// //       truckMarkerRef.current = L.marker(truckPos, {icon:truckIcon, zIndexOffset:1000})
// //         .addTo(map)
// //         .bindPopup(`<div style="background:#161b22;padding:10px;border-radius:8px;min-width:160px;">
// //           <div style="color:#00c8f0;font-weight:700;font-size:11px;margin-bottom:6px;">🚛 LIVE LOCATION</div>
// //           <div style="color:#e0f7fa;font-size:12px;">Lat: ${gpsLoc.lat.toFixed(5)}</div>
// //           <div style="color:#e0f7fa;font-size:12px;">Lng: ${gpsLoc.lng.toFixed(5)}</div>
// //           <div style="color:#00e676;font-size:10px;margin-top:4px;">● GPS Active</div>
// //         </div>`);
// //     }

// //     // ── Draw green "path covered" line from origin to truck ──
// //     const originCoords = getCityCoords(activeRoute.stops[0].name);
// //     if (originCoords) {
// //       const coveredCoords = [originCoords, truckPos];
// //       if (coveredLineRef.current) {
// //         coveredLineRef.current.setLatLngs(coveredCoords);
// //       } else {
// //         coveredLineRef.current = L.polyline(coveredCoords, {
// //           color:'#00e676', weight:5, opacity:0.9,
// //           dashArray:null,
// //         }).addTo(map);
// //       }
// //       // Calculate covered distance
// //       const km = haversineKm(originCoords[0],originCoords[1],truckPos[0],truckPos[1]);
// //       setCoveredKm(Math.round(km));
// //     }

// //     // ── Check if reached destination ──
// //     const destCoords = getCityCoords(activeRoute.stops[activeRoute.stops.length-1].name);
// //     if (destCoords) {
// //       const distToDest = haversineKm(truckPos[0],truckPos[1],destCoords[0],destCoords[1]);
// //       if (distToDest < 5) {  // within 5km = reached
// //         setReached(true);
// //       }
// //     }
// //   }, [gpsLoc?.lat, gpsLoc?.lng]);

// //   // ── BUILD MAP ─────────────────────────────────────────────────
// //   useEffect(() => {
// //     if (!mapContainerRef.current||!activeRoute||!ship) return;

// //     // Clear old markers
// //     truckMarkerRef.current = null;
// //     coveredLineRef.current = null;

// //     if (mapInstanceRef.current) {
// //       try { mapInstanceRef.current.off(); mapInstanceRef.current.remove(); } catch(_) {}
// //       mapInstanceRef.current = null;
// //     }
// //     if (mapContainerRef.current._leaflet_id) {
// //       delete mapContainerRef.current._leaflet_id;
// //     }

// //     const timer = setTimeout(() => {
// //       try {
// //         const map = L.map(mapContainerRef.current, {
// //           center:[20.5937,78.9629], zoom:5, zoomControl:true
// //         });
// //         L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
// //           attribution:'© OpenStreetMap contributors', maxZoom:18,
// //         }).addTo(map);
// //         mapInstanceRef.current = map;

// //         const RISK_COLORS = {Low:'#00e676',Medium:'#ffca28',High:'#ff6d00',Critical:'#ff1744'};
// //         const lineColor = RISK_COLORS[ship.risk_level]||'#00c8f0';

// //         const coords = [];
// //         activeRoute.stops.forEach(stop => {
// //           const c = getCityCoords(stop.name);
// //           if (!c) return;
// //           coords.push(c);

// //           const fillColor = stop.type==='origin'?'#00e676'
// //             :stop.type==='dest'?'#00c8f0':'#ffca28';

// //           L.circleMarker(c, {
// //             radius:stop.type==='waypoint'?9:13,
// //             fillColor, color:'#fff', weight:2.5, opacity:1, fillOpacity:0.95,
// //           }).addTo(map).bindPopup(
// //             `<b>${stop.name}</b><br/>`+
// //             (stop.type==='waypoint'?'🏭 Cold Chain Hub':stop.type==='origin'?'🟢 Origin':'🎯 Destination')+
// //             `<br/><small>${stop.detail}</small>`
// //           );

// //           // Label for origin and destination
// //           if (stop.type!=='waypoint') {
// //             L.marker(c, {
// //               icon:L.divIcon({
// //                 className:'',
// //                 html:`<div style="background:rgba(0,0,0,0.8);color:${fillColor};
// //                   padding:3px 8px;border-radius:4px;font-size:11px;font-weight:700;
// //                   border:1px solid ${fillColor};white-space:nowrap;margin-top:16px;">
// //                   ${stop.name}</div>`,
// //                 iconAnchor:[0,-5],
// //               }),
// //             }).addTo(map);
// //           }
// //         });

// //         if (coords.length >= 2) {
// //           // Grey remaining route
// //           L.polyline(coords, {color:'#8ba8c4',weight:3,opacity:0.5,dashArray:'8,6'}).addTo(map);
// //           // Colored actual route on top
// //           L.polyline(coords, {color:lineColor,weight:5,opacity:0.85}).addTo(map);

// //           // Distance labels
// //           for (let i=0; i<coords.length-1; i++) {
// //             const p1=coords[i], p2=coords[i+1];
// //             const dist=Math.round(haversineKm(p1[0],p1[1],p2[0],p2[1]));
// //             L.marker([(p1[0]+p2[0])/2,(p1[1]+p2[1])/2], {
// //               icon:L.divIcon({
// //                 className:'',
// //                 html:`<div style="background:rgba(0,0,0,0.75);color:#fff;
// //                   padding:2px 7px;border-radius:4px;font-size:10px;font-weight:600;
// //                   border:1px solid ${lineColor};white-space:nowrap;pointer-events:none;">
// //                   ${dist} km</div>`,
// //                 iconSize:[70,22], iconAnchor:[35,11],
// //               }),
// //             }).addTo(map);
// //           }

// //           map.fitBounds(L.latLngBounds(coords), {padding:[50,50]});

// //           // Add truck if GPS already available
// //           const loc = ship?.current_location;
// //           if (loc?.lat && loc?.lng) {
// //             const truckPos = [loc.lat, loc.lng];
// //             const truckIcon = L.divIcon({
// //               className:'',
// //               html:`<div style="font-size:28px;filter:drop-shadow(0 0 8px #00c8f0);">🚛</div>`,
// //               iconSize:[32,32], iconAnchor:[16,16],
// //             });
// //             truckMarkerRef.current = L.marker(truckPos, {icon:truckIcon, zIndexOffset:1000})
// //               .addTo(map);

// //             // Green covered path
// //             const originC = coords[0];
// //             coveredLineRef.current = L.polyline([originC,truckPos], {
// //               color:'#00e676',weight:5,opacity:0.9,
// //             }).addTo(map);
// //           }

// //           setTimeout(() => {
// //             if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
// //           }, 300);
// //         }
// //       } catch(err) { console.error('Map error:',err); }
// //     }, 150);

// //     return () => {
// //       clearTimeout(timer);
// //       truckMarkerRef.current = null;
// //       coveredLineRef.current = null;
// //       if (mapInstanceRef.current) {
// //         try { mapInstanceRef.current.off(); mapInstanceRef.current.remove(); } catch(_) {}
// //         mapInstanceRef.current = null;
// //       }
// //     };
// //   }, [mapKey]);

// //   // ── ML BANNER ─────────────────────────────────────────────────
// //   let mlBanner = null;
// //   if (ship) {
// //     const isCritical = ship.risk_level==='Critical'||ship.hours_to_spoilage<12;
// //     const isHigh = !isCritical&&(ship.risk_level==='High'||ship.quality_remaining<40);
// //     const isMedium = !isCritical&&!isHigh&&ship.risk_level==='Medium';
// //     if (isCritical)
// //       mlBanner = <div className="route-alert" style={{background:'rgba(255,23,68,0.15)',borderColor:'rgba(255,23,68,0.5)',padding:'12px',borderRadius:'6px',marginBottom:'14px'}}><div style={{color:'var(--critical)',fontWeight:700}}>🚨 ML MODEL: Critical risk — Cold Chain Hub route auto-selected. Only {ship.hours_to_spoilage}h remaining.</div></div>;
// //     else if (isHigh)
// //       mlBanner = <div className="route-alert" style={{background:'rgba(255,109,0,0.15)',borderColor:'rgba(255,109,0,0.5)',padding:'12px',borderRadius:'6px',marginBottom:'14px'}}><div style={{color:'var(--high)',fontWeight:700}}>⚠️ ML MODEL: High risk — Cold Chain Hub route recommended ({ship.quality_remaining}% quality).</div></div>;
// //     else if (isMedium)
// //       mlBanner = <div className="route-alert" style={{background:'rgba(255,202,40,0.15)',borderColor:'rgba(255,202,40,0.5)',padding:'12px',borderRadius:'6px',marginBottom:'14px'}}><div style={{color:'var(--medium)',fontWeight:700}}>🔶 ML MODEL: Medium risk — Express route auto-selected.</div></div>;
// //     else
// //       mlBanner = <div className="route-alert" style={{background:'rgba(0,230,118,0.15)',borderColor:'rgba(0,230,118,0.5)',padding:'12px',borderRadius:'6px',marginBottom:'14px'}}><div style={{color:'var(--safe)',fontWeight:700}}>✅ ML MODEL: Low risk — Express route selected for fastest delivery.</div></div>;
// //   }

// //   // ── DESTINATION REACHED BANNER ────────────────────────────────
// //   const reachedBanner = reached && (
// //     <div style={{
// //       background:'rgba(0,230,118,0.15)', border:'2px solid #00e676',
// //       borderRadius:'10px', padding:'16px 20px', marginBottom:'14px',
// //       display:'flex', alignItems:'center', gap:'12px',
// //     }}>
// //       <span style={{fontSize:32}}>🎯</span>
// //       <div>
// //         <div style={{color:'#00e676',fontWeight:700,fontSize:16}}>
// //           DESTINATION REACHED!
// //         </div>
// //         <div style={{color:'#b0c4d8',fontSize:12,marginTop:3}}>
// //           {ship?.name} has arrived at {activeRoute?.stops[activeRoute.stops.length-1]?.name}.
// //           Delivery complete ✅
// //         </div>
// //       </div>
// //     </div>
// //   );

// //   return (
// //     <div className="route-layout">
// //       <div className="panel route-controls-panel">
// //         <div className="panel-title">◈ ROUTE OPTIMIZATION ENGINE</div>
// //         <div className="route-controls">
// //           <div>
// //             <label className="form-label">SHIPMENT</label>
// //             <select className="form-select" value={shipId} onChange={e=>setShipId(e.target.value)}>
// //               <option value="">Select shipment...</option>
// //               {shipments.map(s=>(
// //                 <option key={s.id} value={s.id}>
// //                   {PRODUCT_CONFIG[s.product_type]?.icon} {s.name} ({s.origin} → {s.destination})
// //                 </option>
// //               ))}
// //             </select>
// //           </div>
// //           <div>
// //             <label className="form-label">OPTIMIZE FOR</label>
// //             <select className="form-select" value={objective} onChange={e=>setObjective(e.target.value)}>
// //               {OBJECTIVES.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
// //             </select>
// //           </div>
// //           <div>
// //             <label className="form-label">VEHICLE</label>
// //             <select className="form-select" value={vehicle} onChange={e=>setVehicle(e.target.value)}>
// //               {Object.entries(VEHICLE_CONFIG).map(([k,v])=>(
// //                 <option key={k} value={k}>{v.icon} {v.label}</option>
// //               ))}
// //             </select>
// //           </div>
// //           <div>
// //             <label className="form-label">MAX STOPS</label>
// //             <input className="form-input" type="number" value={maxStops} min={0} max={5}
// //               onChange={e=>setMaxStops(parseInt(e.target.value)||0)} style={{width:80}}/>
// //           </div>
// //         </div>
// //         {ship && (
// //           <div className="ship-context-bar">
// //             <span>{cfg.icon} <strong style={{color:'var(--white)'}}>{ship.name}</strong></span>
// //             <span>{ship.qty_kg?.toLocaleString()} kg · {ship.distance_km}km</span>
// //             <span className={`rb rb-${ship.risk_level}`}>{ship.risk_level} Risk</span>
// //             <span style={{color:'var(--text-secondary)'}}>Quality: {ship.quality_remaining}% · {ship.hours_to_spoilage}h safe</span>
// //             {gpsLoc && (
// //               <span style={{color:gpsLoc.is_live?'#00e676':'#ffca28',fontWeight:600}}>
// //                 {gpsLoc.is_live?'🟢 GPS LIVE':'🟡 GPS'}
// //               </span>
// //             )}
// //           </div>
// //         )}
// //       </div>

// //       {reachedBanner}
// //       {!reached && mlBanner}

// //       {!ship ? (
// //         <div className="panel" style={{textAlign:'center',padding:'60px 0',color:'var(--dim)'}}>
// //           Select a shipment above to generate optimized routes
// //         </div>
// //       ) : (
// //         <div className="route-main">
// //           <div className="left-column">
// //             <div className="panel route-map-panel">
// //               <div className="panel-title" style={{justifyContent:'space-between'}}>
// //                 <span>▶ SELECTED ROUTE — {activeRoute?.tag}</span>
// //                 <span style={{color:'var(--dim)',fontSize:9}}>{activeRoute?.stops.length} stops · {activeRoute?.dist}km</span>
// //               </div>

// //               {/* GPS tracking status */}
// //               <TrackingBadge
// //                 gpsAge={gpsLoc?.age_seconds}
// //                 isLive={gpsLoc?.is_live}
// //                 accuracy={gpsLoc?.accuracy}
// //               />

// //               {/* Progress bar */}
// //               {gpsLoc && activeRoute && (
// //                 <div style={{marginBottom:12}}>
// //                   <div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'#8ba8c4',marginBottom:4}}>
// //                     <span>📍 {activeRoute.stops[0].name}</span>
// //                     <span style={{color:'#00c8f0',fontWeight:700}}>
// //                       {coveredKm}km covered / {activeRoute.dist}km total
// //                     </span>
// //                     <span>🎯 {activeRoute.stops[activeRoute.stops.length-1].name}</span>
// //                   </div>
// //                   <div style={{background:'rgba(255,255,255,0.08)',borderRadius:4,height:6,overflow:'hidden'}}>
// //                     <div style={{
// //                       height:'100%',
// //                       width:`${Math.min(100,Math.round((coveredKm/activeRoute.dist)*100))}%`,
// //                       background:'linear-gradient(90deg,#00e676,#00c8f0)',
// //                       borderRadius:4,
// //                       transition:'width 1s ease',
// //                     }}/>
// //                   </div>
// //                   <div style={{textAlign:'center',fontSize:10,color:'#00c8f0',marginTop:3}}>
// //                     {Math.min(100,Math.round((coveredKm/activeRoute.dist)*100))}% of route completed
// //                   </div>
// //                 </div>
// //               )}

// //               {activeRoute && (
// //                 <div className="route-viz">
// //                   {activeRoute.stops.map((stop,i)=>(
// //                     <StopNode key={i} stop={stop} isLast={i===activeRoute.stops.length-1}/>
// //                   ))}
// //                 </div>
// //               )}
// //               {activeRoute && (
// //                 <div className="route-stats">
// //                   {[
// //                     {label:'DISTANCE',    val:activeRoute.dist+'km',             color:'var(--accent)'},
// //                     {label:'ETA',         val:activeRoute.hrs.toFixed(1)+'h',    color:'var(--text-primary)'},
// //                     {label:'RISK SCORE',  val:activeRoute.riskScore+'/100',      color:activeRoute.riskScore>60?'var(--critical)':activeRoute.riskScore>35?'var(--high)':'var(--safe)'},
// //                     {label:'QUALITY SAVED',val:'+'+activeRoute.qualitySaved+'%', color:'var(--safe)'},
// //                   ].map((s,i)=>(
// //                     <div className="rstat" key={i}>
// //                       <div className="rstat-val" style={{color:s.color}}>{s.val}</div>
// //                       <div className="rstat-label">{s.label}</div>
// //                     </div>
// //                   ))}
// //                 </div>
// //               )}
// //             </div>

// //             <div className="panel alt-panel">
// //               <div className="panel-title">▶ ROUTE ALTERNATIVES</div>
// //               <div className="alt-list">
// //                 {routes.map((r,i)=>(
// //                   <div key={r.id} className={`alt-card ${selected===i?'active':''}`} onClick={()=>setSelected(i)}>
// //                     <div className="alt-card-dot" style={{backgroundColor:r.color}}/>
// //                     <div className="alt-card-body">
// //                       <div className="alt-card-name">{r.name} <span className="alt-tag">[{r.tag}]</span></div>
// //                       <div className="alt-card-meta">{r.dist}km · {r.hrs.toFixed(1)}h · {r.stops.length} stops</div>
// //                       <div className="alt-card-meta" style={{color:'var(--dim)',fontSize:9}}>{r.costSaving}</div>
// //                     </div>
// //                     <div className="alt-card-right">
// //                       <div style={{fontFamily:'var(--font-display)',color:r.color,fontSize:18,fontWeight:700}}>+{r.qualitySaved}%</div>
// //                       <div style={{fontSize:9,color:'var(--dim)'}}>quality saved</div>
// //                       <div style={{fontSize:9,color:r.riskScore>60?'var(--critical)':'var(--safe)',marginTop:3}}>Risk: {r.riskScore}/100</div>
// //                     </div>
// //                   </div>
// //                 ))}
// //               </div>
// //               {ship && ship.risk_index>=2 && (
// //                 <div className="route-alert">
// //                   <div style={{color:'var(--critical)',fontWeight:700,marginBottom:6}}>⚡ HIGH URGENCY DETECTED</div>
// //                   <div style={{fontSize:11,lineHeight:1.6}}>
// //                     {ship.quality_remaining}% quality · only {ship.hours_to_spoilage}h safe window.
// //                     <strong style={{color:'var(--white)'}}> COLD CHAIN HUB ROUTE recommended.</strong>
// //                     {' '}Estimated ₹{Math.round((ship.qty_kg||500)*(ship.value_per_kg||200)*0.18).toLocaleString('en-IN')} value saved.
// //                   </div>
// //                 </div>
// //               )}
// //             </div>
// //           </div>

// //           <div className="right-column">
// //             <div className="panel" style={{padding:0,overflow:'hidden',borderRadius:10}}>
// //               <div key={mapKey} ref={mapContainerRef}
// //                 style={{height:'520px',width:'100%',borderRadius:10}}/>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PRODUCT_CONFIG, VEHICLE_CONFIG } from '../data/constants';
import './RouteOptimizer.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// ── PASTE YOUR OPENROUTESERVICE KEY HERE ──────────────────────
// Get free key at: https://openrouteservice.org/dev/#/signup
const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjM5NTRiMjhiMDRhMDQ1OThiOTNlMzI0ZjExZGJiMjczIiwiaCI6Im11cm11cjY0In0=';

const OBJECTIVES = [
  { value: 'balanced', label: 'Balanced (Risk + Time)' },
  { value: 'fastest', label: 'Fastest Delivery' },
  { value: 'safest', label: 'Safest Route (Min Exposure)' },
  { value: 'economic', label: 'Most Economic' },
];

const ALL_CITY_COORDS = {
  "Mumbai": [19.076, 72.877], "Delhi": [28.613, 77.209],
  "Pune": [18.520, 73.856], "Nashik": [19.997, 73.789],
  "Bangalore": [12.971, 77.594], "Chennai": [13.083, 80.270],
  "Hyderabad": [17.385, 78.486], "Kolkata": [22.572, 88.363],
  "Ahmedabad": [23.022, 72.571], "Surat": [21.170, 72.831],
  "Jaipur": [26.912, 75.787], "Lucknow": [26.847, 80.947],
  "Kochi": [9.931, 76.267], "Bhopal": [23.259, 77.412],
  "Indore": [22.719, 75.857], "Chandigarh": [30.733, 76.779],
  "Patna": [25.594, 85.137], "Guwahati": [26.144, 91.736],
  "Nagpur": [21.146, 79.088], "Vadodara": [22.307, 73.181],
  "Aurangabad": [19.877, 75.340], "Solapur": [17.687, 75.901],
  "Amritsar": [31.634, 74.872], "Ludhiana": [30.901, 75.857],
  "Agra": [27.176, 78.008], "Kanpur": [26.449, 80.331],
  "Haridwar": [29.945, 78.164], "Belgaum": [15.849, 74.497],
  "Coimbatore": [11.016, 76.955], "Kozhikode": [11.258, 75.780],
  "Jabalpur": [23.182, 79.986], "Kota": [25.185, 75.839],
};

function getCityCoords(name) {
  if (!name) return null;
  if (ALL_CITY_COORDS[name]) return ALL_CITY_COORDS[name];
  const key = Object.keys(ALL_CITY_COORDS).find(
    k => k.toLowerCase() === name.toLowerCase()
  );
  return key ? ALL_CITY_COORDS[key] : null;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

// ── REAL ROAD ROUTING via OpenRouteService ────────────────────
// ORS expects [lng, lat] order (GeoJSON)
async function fetchRoadRoute(stops, startOverrideCoords = null) {
  const coords = stops
    .map((s, idx) => {
      if (idx === 0 && startOverrideCoords) return startOverrideCoords;
      return getCityCoords(s.name);
    })
    .filter(Boolean)
    .map(([lat, lng]) => [lng, lat]); // ORS uses [lng, lat]

  if (coords.length < 2) return null;

  try {
    const res = await fetch('https://api.openrouteservice.org/v2/directions/driving-hgv/geojson', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': ORS_API_KEY,
      },
      body: JSON.stringify({ coordinates: coords }),
    });

    if (!res.ok) {
      console.warn('ORS API error:', res.status);
      return null;
    }

    const data = await res.json();
    const geometry = data.features?.[0]?.geometry?.coordinates;
    if (!geometry) return null;

    // Convert back to [lat, lng] for Leaflet
    return geometry.map(([lng, lat]) => [lat, lng]);
  } catch (err) {
    console.warn('Road routing failed, using straight line:', err);
    return null;
  }
}

const HUB_CITIES = [
  "Nagpur", "Nashik", "Surat", "Vadodara", "Ahmedabad", "Indore", "Bhopal",
  "Hyderabad", "Bangalore", "Chennai", "Kochi", "Jaipur", "Agra", "Kanpur",
  "Lucknow", "Chandigarh", "Ludhiana", "Amritsar", "Kolkata", "Solapur",
  "Aurangabad", "Belgaum", "Coimbatore", "Kozhikode",
];

function findNearestHubs(originName, destName, maxHubs = 2) {
  const oC = getCityCoords(originName);
  const dC = getCityCoords(destName);
  if (!oC || !dC) return [];
  const [oLat, oLng] = oC, [dLat, dLng] = dC;
  const straight = haversineKm(oLat, oLng, dLat, dLng);
  const bbox = {
    minLat: Math.min(oLat, dLat) - 4, maxLat: Math.max(oLat, dLat) + 4,
    minLng: Math.min(oLng, dLng) - 4, maxLng: Math.max(oLng, dLng) + 4,
  };
  const candidates = HUB_CITIES.filter(city => {
    if (city === originName || city === destName) return false;
    const c = getCityCoords(city); if (!c) return false;
    const [cLat, cLng] = c;
    if (cLat < bbox.minLat || cLat > bbox.maxLat || cLng < bbox.minLng || cLng > bbox.maxLng) return false;
    return haversineKm(oLat, oLng, cLat, cLng) + haversineKm(cLat, cLng, dLat, dLng) < straight * 1.6;
  });
  if (!candidates.length) return [];
  return candidates
    .map(city => { const c = getCityCoords(city); return { city, d: haversineKm(oLat, oLng, c[0], c[1]) + haversineKm(c[0], c[1], dLat, dLng) }; })
    .sort((a, b) => a.d - b.d)
    .slice(0, maxHubs)
    .map(x => x.city);
}

function buildRoutes(ship, vehicle) {
  const vCfg = VEHICLE_CONFIG[vehicle] || VEHICLE_CONFIG['reefer_truck'];
  const speed = vCfg.speedKmh || 60, riskMult = vCfg.riskMult || 1;
  const dist = ship.distance_km, baseHrs = dist / speed;
  // Always exactly ONE cold hub stop
  const hubs = findNearestHubs(ship.origin, ship.destination, 1);
  const riskBase = ship.risk_index * 25;
  return [
    {
      id: 'express', name: 'EXPRESS ROUTE', tag: 'FASTEST', color: '#00c8f0',
      stops: [
        { name: ship.origin, type: 'origin', detail: 'Immediate departure · Highway priority' },
        { name: ship.destination, type: 'dest', detail: 'Fastest possible arrival' },
      ],
      dist: Math.round(dist * 0.93), hrs: baseHrs * 0.78,
      riskScore: Math.round(riskBase * riskMult * 1.1),
      qualitySaved: Math.round(14 + ship.risk_index * 6),
      costSaving: `+₹${Math.round(dist * 8)} fuel surcharge`,
    },
    {
      id: 'cold_hub', name: 'COLD HUB ROUTE', tag: 'SAFEST', color: '#ffca28',
      stops: [
        { name: ship.origin, type: 'origin', detail: 'Departure with full pre-cooling protocol' },
        // Exactly one cold hub waypoint
        ...(hubs.length > 0 ? [{
          name: hubs[0], type: 'waypoint',
          detail: '🏭 Govt. Approved Cold Chain Hub · Re-icing · Quality Inspection',
        }] : []),
        { name: ship.destination, type: 'dest', detail: 'Guaranteed quality delivery' },
      ],
      dist: Math.round(dist * 1.14), hrs: baseHrs * 1.22,
      riskScore: Math.round(riskBase * riskMult * 0.55),
      qualitySaved: Math.round(20 + ship.risk_index * 7),
      costSaving: `-₹${Math.round((ship.qty_kg || 500) * (ship.value_per_kg || 200) * 0.12)} spoilage prevention`,
    },
  ];
}

function StopNode({ stop, isLast }) {
  return (
    <div className="route-stop">
      <div className="stop-spine">
        <div className={`stop-dot ${stop.type}`} />
        {!isLast && <div className="stop-line" />}
      </div>
      <div className="stop-body">
        <div className="stop-name">{stop.name}</div>
        <div className="stop-detail">{stop.detail}</div>
        {stop.type === 'waypoint' && <span className="rb rb-Medium" style={{ fontSize: 8, marginTop: 4, display: 'inline-block' }}>COLD HUB</span>}
        {stop.type === 'origin' && <span className="rb rb-Low" style={{ fontSize: 8, marginTop: 4, display: 'inline-block' }}>ORIGIN</span>}
        {stop.type === 'dest' && <span className="rb rb-High" style={{ fontSize: 8, marginTop: 4, display: 'inline-block', background: 'rgba(0,200,240,0.1)', color: 'var(--accent)', borderColor: 'var(--accent)' }}>DESTINATION</span>}
      </div>
    </div>
  );
}

// How close (km) the GPS must be to origin for START button to appear
const ORIGIN_NEAR_KM = 10;

export default function RouteOptimizer({ shipments, defaultShipId }) {
  const [shipId, setShipId] = useState(defaultShipId || '');
  const [objective, setObjective] = useState('balanced');
  const [vehicle, setVehicle] = useState('reefer_truck');
  const [maxStops, setMaxStops] = useState(2);
  const [selected, setSelected] = useState(0);
  const [routes, setRoutes] = useState([]);
  const [mapKey, setMapKey] = useState(0);
  const [reached, setReached] = useState(false);
  const [coveredKm, setCoveredKm] = useState(0);
  const [navigating, setNavigating] = useState(false); // true after START pressed
  const [routeLoading, setRouteLoading] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const truckMarkerRef = useRef(null);
  const coveredLineRef = useRef(null);
  const roadPathRef = useRef(null); // stores full road path coords

  const ship = shipments.find(s => s.id === shipId);
  const activeRoute = routes[selected];
  const cfg = ship ? (PRODUCT_CONFIG[ship.product_type] || {}) : {};
  const gpsLoc = ship?.current_location;

  useEffect(() => { if (defaultShipId) setShipId(defaultShipId); }, [defaultShipId]);

  useEffect(() => {
    if (!ship) return;
    setVehicle(ship.vehicle_type || 'reefer_truck');
    const r = buildRoutes(ship, vehicle);
    const isCritical = ship.risk_level === 'Critical' || ship.hours_to_spoilage < 12;
    const isHigh = !isCritical && (ship.risk_level === 'High' || ship.quality_remaining < 40);
    setRoutes(r);
    setSelected((isCritical || isHigh) ? 1 : 0);
    setMapKey(k => k + 1);
    setReached(false);
    setCoveredKm(0);
    setNavigating(false);
    roadPathRef.current = null;
  }, [ship?.id, objective, vehicle, maxStops]);

  useEffect(() => { setMapKey(k => k + 1); }, [selected]);

  // ── UPDATE TRUCK when GPS changes (no map rebuild) ────────────
  useEffect(() => {
    if (!mapInstanceRef.current || !gpsLoc?.lat || !gpsLoc?.lng || !activeRoute) return;
    const map = mapInstanceRef.current;
    const truckPos = [gpsLoc.lat, gpsLoc.lng];

    // Move or create truck marker (always show truck at GPS position)
    if (truckMarkerRef.current) {
      truckMarkerRef.current.setLatLng(truckPos);
    } else {
      const icon = L.divIcon({
        className: '',
        html: `<div style="font-size:28px;filter:drop-shadow(0 0 10px #00c8f0);
          animation:glow 1.5s infinite alternate;">🚛</div>
          <style>@keyframes glow{from{filter:drop-shadow(0 0 4px #00c8f0);}
          to{filter:drop-shadow(0 0 14px #00c8f0);}}</style>`,
        iconSize: [32, 32], iconAnchor: [16, 16],
      });
      truckMarkerRef.current = L.marker(truckPos, { icon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(`<div style="background:#161b22;padding:10px;border-radius:8px;min-width:160px;">
          <div style="color:#00c8f0;font-weight:700;font-size:11px;margin-bottom:6px;">🚛 LIVE LOCATION</div>
          <div style="color:#e0f7fa;font-size:12px;">Lat: ${gpsLoc.lat.toFixed(5)}</div>
          <div style="color:#e0f7fa;font-size:12px;">Lng: ${gpsLoc.lng.toFixed(5)}</div>
          <div style="color:#00e676;font-size:10px;margin-top:4px;">● GPS Active</div>
        </div>`);
    }

    // ── Only draw covered-path line if navigation has started ──
    if (navigating) {
      const path = roadPathRef.current;
      if (path && path.length > 1) {
        let minDist = Infinity, closestIdx = 0;
        path.forEach(([lat, lng], idx) => {
          const d = haversineKm(truckPos[0], truckPos[1], lat, lng);
          if (d < minDist) { minDist = d; closestIdx = idx; }
        });
        const coveredPath = path.slice(0, closestIdx + 1);
        if (coveredLineRef.current) {
          coveredLineRef.current.setLatLngs(coveredPath);
        } else {
          coveredLineRef.current = L.polyline(coveredPath, {
            color: '#00e676', weight: 6, opacity: 0.9,
          }).addTo(map);
        }
        let totalKm = 0;
        for (let i = 1; i <= closestIdx; i++) {
          totalKm += haversineKm(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]);
        }
        setCoveredKm(Math.round(totalKm));
      } else {
        // Fallback: straight green line from origin to truck
        const originC = getCityCoords(activeRoute.stops[0].name);
        if (originC) {
          if (coveredLineRef.current) {
            coveredLineRef.current.setLatLngs([originC, truckPos]);
          } else {
            coveredLineRef.current = L.polyline([originC, truckPos], { color: '#00e676', weight: 6, opacity: 0.9 }).addTo(map);
          }
          setCoveredKm(Math.round(haversineKm(originC[0], originC[1], truckPos[0], truckPos[1])));
        }
      }

      // Destination reached check (only during navigation)
      const destC = getCityCoords(activeRoute.stops[activeRoute.stops.length - 1].name);
      if (destC && haversineKm(truckPos[0], truckPos[1], destC[0], destC[1]) < 5) {
        setReached(true);
      }
    }
  }, [gpsLoc?.lat, gpsLoc?.lng, navigating]);

  // ── BUILD MAP ─────────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || !activeRoute || !ship) return;
    truckMarkerRef.current = null;
    coveredLineRef.current = null;

    if (mapInstanceRef.current) {
      try { mapInstanceRef.current.off(); mapInstanceRef.current.remove(); } catch (_) { }
      mapInstanceRef.current = null;
    }
    if (mapContainerRef.current._leaflet_id) delete mapContainerRef.current._leaflet_id;

    const timer = setTimeout(async () => {
      try {
        const map = L.map(mapContainerRef.current, {
          center: [20.5937, 78.9629], zoom: 5, zoomControl: true,
        });

        // Dark tiles
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '© OSM © CARTO', subdomains: 'abcd', maxZoom: 19,
        }).addTo(map);

        mapInstanceRef.current = map;

        const RISK_COLORS = { Low: '#00e676', Medium: '#ffca28', High: '#ff6d00', Critical: '#ff1744' };
        const lineColor = RISK_COLORS[ship.risk_level] || '#00c8f0';

        const originC = getCityCoords(activeRoute.stops[0].name);
        let startOverride = null;
        if (gpsLoc?.lat && originC && haversineKm(gpsLoc.lat, gpsLoc.lng, originC[0], originC[1]) <= ORIGIN_NEAR_KM) {
          startOverride = [gpsLoc.lat, gpsLoc.lng];
        }

        const stopCoords = activeRoute.stops
          .map((s, i) => (i === 0 && startOverride) ? startOverride : getCityCoords(s.name))
          .filter(Boolean);

        if (stopCoords.length >= 2) {

          // ── Try real road routing ──────────────────────────
          setRouteLoading(true);
          let roadPath = null;

          if (ORS_API_KEY !== 'YOUR_ORS_API_KEY_HERE') {
            roadPath = await fetchRoadRoute(activeRoute.stops, startOverride);
          }
          setRouteLoading(false);

          if (roadPath && roadPath.length > 1) {
            // ── REAL ROAD PATH ──
            roadPathRef.current = roadPath;

            // Shadow/glow effect
            L.polyline(roadPath, { color: lineColor, weight: 10, opacity: 0.12 }).addTo(map);
            // Main road line
            L.polyline(roadPath, { color: lineColor, weight: 4, opacity: 0.95 }).addTo(map);

            map.fitBounds(L.latLngBounds(roadPath), { padding: [40, 40] });
          } else {
            // ── FALLBACK: straight line ──
            roadPathRef.current = null;
            L.polyline(stopCoords, { color: '#8ba8c4', weight: 2, opacity: 0.4, dashArray: '6,5' }).addTo(map);
            L.polyline(stopCoords, { color: lineColor, weight: 4, opacity: 0.85 }).addTo(map);
            map.fitBounds(L.latLngBounds(stopCoords), { padding: [50, 50] });
          }

          // ── Stop markers (origin, hubs, destination) ──
          activeRoute.stops.forEach(stop => {
            const c = getCityCoords(stop.name);
            if (!c) return;

            const fillColor = stop.type === 'origin' ? '#00e676'
              : stop.type === 'dest' ? '#00c8f0' : '#ffab00';
            const radius = stop.type === 'waypoint' ? 9 : 14;

            // Glow circle
            L.circleMarker(c, { radius: radius + 6, fillColor: lineColor, color: 'transparent', fillOpacity: 0.12 }).addTo(map);
            // Main circle
            L.circleMarker(c, { radius, fillColor, color: '#fff', weight: 2.5, opacity: 1, fillOpacity: 0.95 })
              .addTo(map)
              .bindPopup(`<div style="background:#161b22;padding:10px 14px;border-radius:8px;min-width:130px;">
                <div style="font-size:10px;font-weight:700;color:${fillColor};margin-bottom:4px;letter-spacing:1px;">
                  ${stop.type === 'origin' ? '📍 ORIGIN' : stop.type === 'dest' ? '🎯 DESTINATION' : '🧊 COLD HUB'}
                </div>
                <div style="font-size:15px;font-weight:600;color:#e0f7fa;">${stop.name}</div>
                <div style="font-size:10px;color:rgba(255,255,255,0.4);margin-top:3px;">${stop.detail}</div>
              </div>`);

            // City label
            L.marker(c, {
              icon: L.divIcon({
                className: '',
                html: `<div style="background:rgba(0,0,0,0.85);color:${fillColor};
                  padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700;
                  border:1px solid ${fillColor};white-space:nowrap;margin-top:18px;">
                  ${stop.name}</div>`,
                iconAnchor: [0, -6],
              }),
            }).addTo(map);
          });

          // Distance label at midpoint
          const mid = stopCoords[Math.floor(stopCoords.length / 2)];
          L.marker(mid, {
            icon: L.divIcon({
              className: '',
              html: `<div style="background:rgba(0,0,0,0.8);color:#fff;
                padding:3px 10px;border-radius:4px;font-size:11px;font-weight:600;
                border:1px solid ${lineColor};white-space:nowrap;">
                ${activeRoute.dist} km · ${activeRoute.hrs.toFixed(1)}h</div>`,
              iconSize: [100, 24], iconAnchor: [50, 12],
            }),
          }).addTo(map);

          // ── Add live truck marker only (NO covered-path line at build time) ──
          // The covered-path line is only drawn after user presses START NAVIGATION
          const loc = ship?.current_location;
          if (loc?.lat && loc?.lng) {
            const truckPos = [loc.lat, loc.lng];
            const icon = L.divIcon({
              className: '',
              html: `<div style="font-size:28px;filter:drop-shadow(0 0 10px #00c8f0);
                animation:glow 1.5s infinite alternate;">🚛</div>
                <style>@keyframes glow{from{filter:drop-shadow(0 0 4px #00c8f0);}
                to{filter:drop-shadow(0 0 14px #00c8f0);}}</style>`,
              iconSize: [32, 32], iconAnchor: [16, 16],
            });
            truckMarkerRef.current = L.marker(truckPos, { icon, zIndexOffset: 1000 }).addTo(map);
            // NOTE: coveredLineRef is NOT created here — only created on navigation start
          }

          setTimeout(() => { if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize(); }, 300);
        }
      } catch (err) { console.error('Map error:', err); }
    }, 150);

    return () => {
      clearTimeout(timer);
      truckMarkerRef.current = null;
      coveredLineRef.current = null;
      if (mapInstanceRef.current) {
        try { mapInstanceRef.current.off(); mapInstanceRef.current.remove(); } catch (_) { }
        mapInstanceRef.current = null;
      }
    };
  }, [mapKey]);

  // ── ML BANNER ─────────────────────────────────────────────────
  let mlBanner = null;
  if (ship) {
    const isCritical = ship.risk_level === 'Critical' || ship.hours_to_spoilage < 12;
    const isHigh = !isCritical && (ship.risk_level === 'High' || ship.quality_remaining < 40);
    const isMedium = !isCritical && !isHigh && ship.risk_level === 'Medium';
    if (isCritical)
      mlBanner = <div className="route-alert" style={{ background: 'rgba(255,23,68,0.15)', borderColor: 'rgba(255,23,68,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--critical)', fontWeight: 700 }}>🚨 ML MODEL: Critical risk — Cold Chain Hub route auto-selected. {ship.hours_to_spoilage <= 0 ? 'Quality life expired.' : `Only ${ship.hours_to_spoilage}h remaining.`}</div></div>;
    else if (isHigh)
      mlBanner = <div className="route-alert" style={{ background: 'rgba(255,109,0,0.15)', borderColor: 'rgba(255,109,0,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--high)', fontWeight: 700 }}>⚠️ ML MODEL: High risk — Cold Chain Hub route recommended ({ship.quality_remaining}% quality).</div></div>;
    else if (isMedium)
      mlBanner = <div className="route-alert" style={{ background: 'rgba(255,202,40,0.15)', borderColor: 'rgba(255,202,40,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--medium)', fontWeight: 700 }}>🔶 ML MODEL: Medium risk — Express route auto-selected.</div></div>;
    else
      mlBanner = <div className="route-alert" style={{ background: 'rgba(0,230,118,0.15)', borderColor: 'rgba(0,230,118,0.5)', padding: '12px', borderRadius: '6px', marginBottom: '14px' }}><div style={{ color: 'var(--safe)', fontWeight: 700 }}>✅ ML MODEL: Low risk — Express route selected for fastest delivery.</div></div>;
  }

  const reachedBanner = reached && (
    <div style={{
      background: 'rgba(0,230,118,0.15)', border: '2px solid #00e676',
      borderRadius: '10px', padding: '16px 20px', marginBottom: '14px',
      display: 'flex', alignItems: 'center', gap: '12px'
    }}>
      <span style={{ fontSize: 32 }}>🎯</span>
      <div>
        <div style={{ color: '#00e676', fontWeight: 700, fontSize: 16 }}>DESTINATION REACHED!</div>
        <div style={{ color: '#b0c4d8', fontSize: 12, marginTop: 3 }}>
          {ship?.name} has arrived at {activeRoute?.stops[activeRoute.stops.length - 1]?.name}. Delivery complete ✅
        </div>
      </div>
    </div>
  );

  return (
    <div className="route-layout">
      <div className="panel route-controls-panel">
        <div className="panel-title">◈ ROUTE OPTIMIZATION ENGINE</div>
        <div className="route-controls">
          <div>
            <label className="form-label">SHIPMENT</label>
            <select className="form-select" value={shipId} onChange={e => setShipId(e.target.value)}>
              <option value="">Select shipment...</option>
              {shipments.map(s => (
                <option key={s.id} value={s.id}>
                  {PRODUCT_CONFIG[s.product_type]?.icon} {s.name} ({s.origin} → {s.destination})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">OPTIMIZE FOR</label>
            <select className="form-select" value={objective} onChange={e => setObjective(e.target.value)}>
              {OBJECTIVES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">VEHICLE</label>
            <select className="form-select" value={vehicle} onChange={e => setVehicle(e.target.value)}>
              {Object.entries(VEHICLE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.icon} {v.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">MAX STOPS</label>
            <input className="form-input" type="number" value={maxStops} min={0} max={5}
              onChange={e => setMaxStops(parseInt(e.target.value) || 0)} style={{ width: 80 }} />
          </div>
        </div>
        {ship && (
          <div className="ship-context-bar">
            <span>{cfg.icon} <strong style={{ color: 'var(--white)' }}>{ship.name}</strong></span>
            <span>{ship.qty_kg?.toLocaleString()} kg · {ship.distance_km}km</span>
            <span className={`rb rb-${ship.risk_level}`}>{ship.risk_level} Risk</span>
            <span style={{ color: 'var(--text-secondary)' }}>Quality: {ship.quality_remaining}% · {ship.hours_to_spoilage <= 0 ? 'Quality life expired' : `${ship.hours_to_spoilage}h safe`}</span>
            {gpsLoc && (
              <span style={{ color: gpsLoc.is_live ? '#00e676' : '#ffca28', fontWeight: 600 }}>
                {gpsLoc.is_live ? '🟢 GPS LIVE' : '🟡 GPS'}
              </span>
            )}
          </div>
        )}
      </div>

      {reachedBanner}
      {!reached && mlBanner}

      {routeLoading && (
        <div style={{
          textAlign: 'center', padding: '8px', fontSize: 11, color: '#00c8f0',
          background: 'rgba(0,200,240,0.05)', borderRadius: 6, marginBottom: 8
        }}>
          🗺️ Loading real road route...
        </div>
      )}

      {!ship ? (
        <div className="panel" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--dim)' }}>
          Select a shipment above to generate optimized routes
        </div>
      ) : (
        <div className="route-main">
          <div className="left-column">
            <div className="panel route-map-panel">
              <div className="panel-title" style={{ justifyContent: 'space-between' }}>
                <span>▶ SELECTED ROUTE — {activeRoute?.tag}</span>
                <span style={{ color: 'var(--dim)', fontSize: 9 }}>{activeRoute?.stops.length} stops · {activeRoute?.dist}km</span>
              </div>

              {/* GPS status + START NAVIGATION button */}
              {(() => {
                const originC = activeRoute ? getCityCoords(activeRoute.stops[0].name) : null;
                const isNearOrigin = gpsLoc?.lat && originC
                  ? haversineKm(gpsLoc.lat, gpsLoc.lng, originC[0], originC[1]) <= ORIGIN_NEAR_KM
                  : false;
                const showStart = isNearOrigin && !navigating && !reached;
                return (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                      background: gpsLoc?.is_live ? 'rgba(0,230,118,0.1)' : gpsLoc ? 'rgba(255,202,40,0.1)' : 'rgba(0,0,0,0.2)',
                      borderRadius: 8, border: `1px solid ${gpsLoc?.is_live ? 'rgba(0,230,118,0.3)' : gpsLoc ? 'rgba(255,202,40,0.3)' : 'rgba(255,255,255,0.08)'}`,
                      fontSize: 11, color: gpsLoc?.is_live ? '#00e676' : gpsLoc ? '#ffca28' : '#8ba8c4', fontWeight: 600
                    }}>
                      <span style={{
                        width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                        background: gpsLoc?.is_live ? '#00e676' : gpsLoc ? '#ffca28' : '#8ba8c4', display: 'inline-block',
                        boxShadow: gpsLoc?.is_live ? '0 0 6px #00e676' : gpsLoc ? '0 0 6px #ffca28' : 'none'
                      }} />
                      <span style={{ flex: 1 }}>
                        {gpsLoc?.is_live
                          ? `🚛 LIVE GPS · ±${Math.round(gpsLoc.accuracy || 0)}m · ${Math.round(gpsLoc.age_seconds || 0)}s ago`
                          : gpsLoc
                            ? `🟡 GPS · Last update ${Math.round(gpsLoc.age_seconds || 0)}s ago`
                            : '⚪ No GPS — open track.html on phone'}
                      </span>
                      {navigating && (
                        <span style={{ fontSize: 10, color: '#00e676', fontWeight: 700 }}>● NAVIGATING</span>
                      )}
                    </div>

                    {/* START NAVIGATION button — only when GPS is near origin */}
                    {showStart && (
                      <button
                        onClick={() => setNavigating(true)}
                        style={{
                          marginTop: 8, width: '100%', padding: '10px 0',
                          background: 'linear-gradient(90deg,#00e676,#00c8f0)',
                          border: 'none', borderRadius: 8, cursor: 'pointer',
                          color: '#0d1117', fontWeight: 800, fontSize: 13, letterSpacing: 1,
                          boxShadow: '0 0 18px rgba(0,230,118,0.4)',
                          animation: 'startPulse 1.5s infinite alternate',
                        }}
                      >
                        🚀 START NAVIGATION → {activeRoute?.stops[activeRoute.stops.length - 1]?.name}
                      </button>
                    )}
                    <style>{`@keyframes startPulse{
                      from{box-shadow:0 0 10px rgba(0,230,118,0.3);}
                      to{box-shadow:0 0 22px rgba(0,200,240,0.6);}
                    }`}</style>
                  </div>
                );
              })()}

              {/* Progress bar — only during active navigation */}
              {navigating && gpsLoc && activeRoute && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#8ba8c4', marginBottom: 4 }}>
                    <span>📍 {activeRoute.stops[0].name}</span>
                    <span style={{ color: '#00c8f0', fontWeight: 700 }}>{coveredKm}km / {activeRoute.dist}km</span>
                    <span>🎯 {activeRoute.stops[activeRoute.stops.length - 1].name}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(100, Math.round((coveredKm / activeRoute.dist) * 100))}%`,
                      background: 'linear-gradient(90deg,#00e676,#00c8f0)',
                      borderRadius: 4, transition: 'width 1s ease',
                    }} />
                  </div>
                  <div style={{ textAlign: 'center', fontSize: 10, color: '#00c8f0', marginTop: 3 }}>
                    {Math.min(100, Math.round((coveredKm / activeRoute.dist) * 100))}% of route completed
                  </div>
                </div>
              )}

              {activeRoute && (
                <div className="route-viz">
                  {activeRoute.stops.map((stop, i) => (
                    <StopNode key={i} stop={stop} isLast={i === activeRoute.stops.length - 1} />
                  ))}
                </div>
              )}
              {activeRoute && (
                <div className="route-stats">
                  {[
                    { label: 'DISTANCE', val: activeRoute.dist + 'km', color: 'var(--accent)' },
                    { label: 'ETA', val: activeRoute.hrs.toFixed(1) + 'h', color: 'var(--text-primary)' },
                    { label: 'RISK SCORE', val: activeRoute.riskScore + '/100', color: activeRoute.riskScore > 60 ? 'var(--critical)' : activeRoute.riskScore > 35 ? 'var(--high)' : 'var(--safe)' },
                    { label: 'QUALITY SAVED', val: '+' + activeRoute.qualitySaved + '%', color: 'var(--safe)' },
                  ].map((s, i) => (
                    <div className="rstat" key={i}>
                      <div className="rstat-val" style={{ color: s.color }}>{s.val}</div>
                      <div className="rstat-label">{s.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel alt-panel">
              <div className="panel-title">▶ ROUTE ALTERNATIVES</div>
              <div className="alt-list">
                {routes.map((r, i) => (
                  <div key={r.id} className={`alt-card ${selected === i ? 'active' : ''}`} onClick={() => setSelected(i)}>
                    <div className="alt-card-dot" style={{ backgroundColor: r.color }} />
                    <div className="alt-card-body">
                      <div className="alt-card-name">{r.name} <span className="alt-tag">[{r.tag}]</span></div>
                      <div className="alt-card-meta">{r.dist}km · {r.hrs.toFixed(1)}h · {r.stops.length} stops</div>
                      <div className="alt-card-meta" style={{ color: 'var(--dim)', fontSize: 9 }}>{r.costSaving}</div>
                    </div>
                    <div className="alt-card-right">
                      <div style={{ fontFamily: 'var(--font-display)', color: r.color, fontSize: 18, fontWeight: 700 }}>+{r.qualitySaved}%</div>
                      <div style={{ fontSize: 9, color: 'var(--dim)' }}>quality saved</div>
                      <div style={{ fontSize: 9, color: r.riskScore > 60 ? 'var(--critical)' : 'var(--safe)', marginTop: 3 }}>Risk: {r.riskScore}/100</div>
                    </div>
                  </div>
                ))}
              </div>
              {ship && ship.risk_index >= 2 && (
                <div className="route-alert">
                  <div style={{ color: 'var(--critical)', fontWeight: 700, marginBottom: 6 }}>⚡ HIGH URGENCY DETECTED</div>
                  <div style={{ fontSize: 11, lineHeight: 1.6 }}>
                    {ship.quality_remaining}% quality · {ship.hours_to_spoilage <= 0 ? 'Quality life expired.' : `only ${ship.hours_to_spoilage}h safe window.`}
                    <strong style={{ color: 'var(--white)' }}> COLD CHAIN HUB ROUTE recommended.</strong>
                    {' '}Estimated ₹{Math.round((ship.qty_kg || 500) * (ship.value_per_kg || 200) * 0.18).toLocaleString('en-IN')} value saved.
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="right-column">
            <div className="panel" style={{ padding: 0, overflow: 'hidden', borderRadius: 10 }}>
              <div key={mapKey} ref={mapContainerRef}
                style={{ height: '520px', width: '100%', borderRadius: 10 }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}