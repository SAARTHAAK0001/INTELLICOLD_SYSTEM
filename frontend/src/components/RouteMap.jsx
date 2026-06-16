// ================================================================
//  RouteMap.jsx — IntelliCold
//  Shows route on dark Leaflet map + live 🚛 truck from phone GPS
// ================================================================

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet broken icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// City stop markers
const makeIcon = (color, emoji) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:30px;height:30px;
      border-radius:50% 50% 50% 0;transform:rotate(-45deg);
      border:3px solid rgba(255,255,255,0.85);
      box-shadow:0 3px 12px rgba(0,0,0,0.5);
      display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);font-size:12px;">${emoji}</span>
    </div>`,
    iconSize: [30,30], iconAnchor: [15,30], popupAnchor: [0,-34],
  });

// Live truck marker
const truckIcon = L.divIcon({
  className: "",
  html: `<div style="font-size:26px;filter:drop-shadow(0 0 8px #00c8f0);
    animation:truckPulse 2s infinite;">🚛</div>
    <style>
    @keyframes truckPulse {
      0%,100%{filter:drop-shadow(0 0 6px #00c8f0);}
      50%{filter:drop-shadow(0 0 14px #00c8f0);}
    }
    </style>`,
  iconSize: [32,32], iconAnchor: [16,16],
});

const ICONS = {
  origin:   makeIcon("#00e676","🟢"),
  waypoint: makeIcon("#ffab00","🔵"),
  dest:     makeIcon("#ff1744","🔴"),
};

// Indian city coordinates
const COORDS = {
  mumbai:[19.076,72.877],    delhi:[28.613,77.209],
  bangalore:[12.971,77.594], bengaluru:[12.971,77.594],
  hyderabad:[17.385,78.486], chennai:[13.082,80.270],
  pune:[18.520,73.856],      nashik:[19.998,73.790],
  surat:[21.170,72.831],     ahmedabad:[23.022,72.571],
  kolkata:[22.572,88.363],   jaipur:[26.912,75.787],
  lucknow:[26.846,80.946],   nagpur:[21.145,79.088],
  indore:[22.719,75.857],    bhopal:[23.259,77.412],
  chandigarh:[30.734,76.779],amritsar:[31.634,74.872],
  anand:[22.556,72.951],     vadodara:[22.307,73.181],
  kochi:[9.931,76.267],      coimbatore:[11.017,76.955],
};

const getCoords = name => name ? COORDS[name.toLowerCase().trim()] || null : null;

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions?.length > 1)
      map.fitBounds(L.latLngBounds(positions), { padding:[40,40] });
  }, [positions]);
  return null;
}

function curvedPath(points) {
  const path = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i+1];
    const mx = (a[0]+b[0])/2 + (Math.random()-0.5)*0.5;
    const my = (a[1]+b[1])/2 + (Math.random()-0.5)*0.5;
    for (let t = 0; t <= 40; t++) {
      const r = t/40;
      path.push([
        (1-r)*(1-r)*a[0] + 2*(1-r)*r*mx + r*r*b[0],
        (1-r)*(1-r)*a[1] + 2*(1-r)*r*my + r*r*b[1],
      ]);
    }
  }
  return path;
}

// ── Main export ───────────────────────────────────────────────
// Props:
//   stops          — array of {name, type, detail}
//   routeName      — string label
//   currentLocation — {lat, lng, accuracy, is_live} from backend
//                     (comes from ship.current_location in RouteOptimizer)

export default function RouteMap({ stops = [], routeName = "ROUTE MAP", currentLocation }) {
  const [path, setPath] = useState([]);

  useEffect(() => {
    if (stops.length < 2) return;
    const coords = stops.map(s => getCoords(s.name)).filter(Boolean);
    if (coords.length >= 2) setPath(curvedPath(coords));
  }, [stops]);

  const coordList = stops.map(s => getCoords(s.name)).filter(Boolean);
  const center    = coordList[0] || [20.5937, 78.9629];

  if (stops.length < 2) return null;

  const hasLiveGPS = currentLocation && currentLocation.lat && currentLocation.lng;

  return (
    <div style={{
      marginTop:"14px", borderRadius:"10px", overflow:"hidden",
      border:"1px solid rgba(0,200,240,0.15)", height:"360px",
      position:"relative", background:"#0d1117",
    }}>
      {/* Route label */}
      <div style={{
        position:"absolute", top:10, left:10, zIndex:1000,
        background:"rgba(13,17,23,0.92)",
        border:"1px solid rgba(0,200,240,0.25)",
        borderRadius:"6px", padding:"5px 12px",
        fontSize:"11px", color:"#00c8f0", fontWeight:700,
        letterSpacing:"0.8px", backdropFilter:"blur(8px)",
      }}>
        🗺️ {routeName}
      </div>

      {/* GPS status badge */}
      <div style={{
        position:"absolute", top:10, right:10, zIndex:1000,
        background:"rgba(13,17,23,0.92)",
        border:`1px solid ${hasLiveGPS && currentLocation.is_live ? "rgba(0,230,118,0.4)" : "rgba(255,255,255,0.08)"}`,
        borderRadius:"6px", padding:"5px 12px",
        fontSize:"10px", backdropFilter:"blur(8px)",
        color: hasLiveGPS && currentLocation.is_live ? "#00e676" : "#8ba8c4",
        fontWeight:600,
      }}>
        {hasLiveGPS && currentLocation.is_live
          ? `🟢 LIVE GPS · ±${Math.round(currentLocation.accuracy || 0)}m`
          : hasLiveGPS
          ? `🟡 GPS · ${Math.round(currentLocation.age_seconds || 0)}s ago`
          : "⚪ No GPS — open track.html on phone"}
      </div>

      {/* Legend */}
      <div style={{
        position:"absolute", bottom:10, left:10, zIndex:1000,
        background:"rgba(13,17,23,0.92)",
        border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:"6px", padding:"8px 12px",
        backdropFilter:"blur(8px)",
        display:"flex", flexDirection:"column", gap:"5px",
      }}>
        {stops.map((s,i) => (
          <div key={i} style={{display:"flex",alignItems:"center",gap:"7px",fontSize:"11px",color:"rgba(255,255,255,0.7)"}}>
            <span style={{
              width:9, height:9, borderRadius:"50%", flexShrink:0,
              background: s.type==="origin"?"#00e676":s.type==="dest"?"#ff1744":"#ffab00",
              boxShadow:`0 0 5px ${s.type==="origin"?"#00e676":s.type==="dest"?"#ff1744":"#ffab00"}`,
            }}/>
            {s.name}
          </div>
        ))}
        {hasLiveGPS && (
          <div style={{display:"flex",alignItems:"center",gap:"7px",fontSize:"11px",color:"rgba(255,255,255,0.7)"}}>
            <span style={{fontSize:"14px"}}>🚛</span> Live Truck
          </div>
        )}
      </div>

      <MapContainer center={center} zoom={5} style={{height:"100%",width:"100%"}}>
        {/* Dark tiles matching IntelliCold theme */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OSM &copy; CARTO'
          subdomains="abcd" maxZoom={19}
        />

        {coordList.length > 1 && <FitBounds positions={coordList} />}

        {/* Route glow + line */}
        {path.length > 0 && <>
          <Polyline positions={path} pathOptions={{color:"#00c8f0",weight:12,opacity:0.07}}/>
          <Polyline positions={path} pathOptions={{color:"#00c8f0",weight:3, opacity:0.95}}/>
        </>}

        {/* City stop markers */}
        {stops.map((stop,i) => {
          const c = getCoords(stop.name);
          if (!c) return null;
          return (
            <Marker key={i} position={c} icon={ICONS[stop.type] || ICONS.waypoint}>
              <Popup>
                <div style={{background:"#161b22",padding:"10px 14px",borderRadius:"8px",minWidth:"130px"}}>
                  <div style={{fontSize:"10px",fontWeight:700,letterSpacing:"1px",marginBottom:"4px",
                    color:stop.type==="origin"?"#00e676":stop.type==="dest"?"#ff1744":"#ffab00"}}>
                    {stop.type==="origin"?"📍 ORIGIN":stop.type==="dest"?"🎯 DESTINATION":"🧊 COLD HUB"}
                  </div>
                  <div style={{fontSize:"15px",fontWeight:600,color:"#e0f7fa"}}>{stop.name}</div>
                  {stop.detail && (
                    <div style={{fontSize:"11px",color:"rgba(255,255,255,0.4)",marginTop:"3px"}}>{stop.detail}</div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* 🚛 LIVE TRUCK MARKER from phone GPS */}
        {hasLiveGPS && (
          <Marker position={[currentLocation.lat, currentLocation.lng]} icon={truckIcon}>
            <Popup>
              <div style={{background:"#161b22",padding:"10px 14px",borderRadius:"8px",minWidth:"150px"}}>
                <div style={{fontSize:"10px",fontWeight:700,color:"#00c8f0",marginBottom:"6px",letterSpacing:"1px"}}>
                  🚛 LIVE TRUCK LOCATION
                </div>
                <div style={{fontSize:"11px",color:"rgba(255,255,255,0.6)",marginBottom:"3px"}}>
                  Lat: <span style={{color:"#fff",fontFamily:"monospace"}}>{currentLocation.lat.toFixed(5)}</span>
                </div>
                <div style={{fontSize:"11px",color:"rgba(255,255,255,0.6)",marginBottom:"3px"}}>
                  Lng: <span style={{color:"#fff",fontFamily:"monospace"}}>{currentLocation.lng.toFixed(5)}</span>
                </div>
                {currentLocation.accuracy && (
                  <div style={{fontSize:"11px",color:"rgba(255,255,255,0.6)",marginBottom:"3px"}}>
                    Accuracy: <span style={{color:"#ffca28"}}>±{Math.round(currentLocation.accuracy)}m</span>
                  </div>
                )}
                <div style={{fontSize:"10px",color:currentLocation.is_live?"#00e676":"#ffca28",marginTop:"6px"}}>
                  {currentLocation.is_live ? "● GPS Active" : `● Updated ${Math.round(currentLocation.age_seconds)}s ago`}
                </div>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
