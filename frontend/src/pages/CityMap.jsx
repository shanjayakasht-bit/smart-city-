import React, { useState, useEffect, useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Map, Layers, Filter, Radio, RefreshCw,
  Car, Zap, Droplets, HeartPulse, Shield, ParkingSquare, Wind
} from 'lucide-react';
import { getSocket } from '../services/socket';

// Fix default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makeIcon = (color, emoji) => L.divIcon({
  className: '',
  html: `<div style="width:36px;height:36px;background:${color};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 12px ${color}88;border:2px solid rgba(255,255,255,0.3)">${emoji}</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

const CITY_CENTER = [17.3850, 78.4867]; // Hyderabad

const MARKERS = [
  // Hospitals
  { id: 'h1', type: 'hospital',  lat: 17.395,  lng: 78.476, name: 'City General Hospital',    info: 'Capacity: 500 beds | Available: 82' },
  { id: 'h2', type: 'hospital',  lat: 17.370,  lng: 78.510, name: 'Apollo Medical Center',     info: 'Capacity: 300 beds | Available: 41' },
  // Police
  { id: 'p1', type: 'police',   lat: 17.390,  lng: 78.495, name: 'Central Police Station',    info: 'Units: 24 | Response time: 4.2 min' },
  { id: 'p2', type: 'police',   lat: 17.375,  lng: 78.465, name: 'North District HQ',          info: 'Units: 18 | Response time: 6.1 min' },
  // Fire
  { id: 'f1', type: 'fire',     lat: 17.402,  lng: 78.488, name: 'Fire Station Alpha',         info: 'Engines: 4 | Status: Standby' },
  { id: 'f2', type: 'fire',     lat: 17.368,  lng: 78.472, name: 'Fire Station Bravo',         info: 'Engines: 3 | Status: Active' },
  // Traffic
  { id: 't1', type: 'traffic',  lat: 17.385,  lng: 78.480, name: 'Traffic Signal — Jn 1',     info: 'Flow: 62 mph | Status: Green' },
  { id: 't2', type: 'traffic',  lat: 17.392,  lng: 78.462, name: 'Traffic Signal — Jn 2',     info: 'Flow: 45 mph | Status: Yellow' },
  { id: 't3', type: 'traffic',  lat: 17.378,  lng: 78.501, name: 'Traffic Signal — Jn 3',     info: 'Flow: 71 mph | Status: Green' },
  // Energy
  { id: 'e1', type: 'energy',   lat: 17.398,  lng: 78.470, name: 'Power Substation A',        info: 'Load: 73 kW | Status: Normal' },
  { id: 'e2', type: 'energy',   lat: 17.372,  lng: 78.489, name: 'Power Substation B',        info: 'Load: 91 kW | Status: High' },
  // Water
  { id: 'w1', type: 'water',    lat: 17.387,  lng: 78.475, name: 'Water Pump Station',        info: 'Flow: 84% | Pressure: OK' },
  // Waste
  { id: 'b1', type: 'waste',    lat: 17.394,  lng: 78.483, name: 'Smart Bin — Sector 7',      info: 'Fill: 62% | Next pickup: 2h' },
  { id: 'b2', type: 'waste',    lat: 17.376,  lng: 78.469, name: 'Smart Bin — Sector 4',      info: 'Fill: 89% | URGENT PICKUP' },
  // Parking
  { id: 'pk1', type: 'parking', lat: 17.389,  lng: 78.493, name: 'Smart Parking Lot A',       info: 'Available: 47/120 slots' },
  { id: 'pk2', type: 'parking', lat: 17.381,  lng: 78.459, name: 'Smart Parking Lot B',       info: 'Available: 12/80 slots' },
];

const ICON_MAP = {
  hospital: makeIcon('#8b5cf6', '🏥'),
  police:   makeIcon('#3b82f6', '🚔'),
  fire:     makeIcon('#ef4444', '🚒'),
  traffic:  makeIcon('#f59e0b', '🚦'),
  energy:   makeIcon('#fbbf24', '⚡'),
  water:    makeIcon('#06b6d4', '💧'),
  waste:    makeIcon('#10b981', '🗑️'),
  parking:  makeIcon('#f97316', '🅿️'),
};

const FILTER_OPTIONS = [
  { key: 'all',      label: 'All',         icon: Layers,       color: '#94a3b8' },
  { key: 'hospital', label: 'Hospitals',   icon: HeartPulse,   color: '#8b5cf6' },
  { key: 'police',   label: 'Police',      icon: Shield,       color: '#3b82f6' },
  { key: 'fire',     label: 'Fire',        icon: Shield,       color: '#ef4444' },
  { key: 'traffic',  label: 'Traffic',     icon: Car,          color: '#f59e0b' },
  { key: 'energy',   label: 'Energy',      icon: Zap,          color: '#fbbf24' },
  { key: 'water',    label: 'Water',       icon: Droplets,     color: '#06b6d4' },
  { key: 'waste',    label: 'Waste',       icon: Wind,         color: '#10b981' },
  { key: 'parking',  label: 'Parking',     icon: ParkingSquare,color: '#f97316' },
];

const MapStats = ({ markers, filter }) => {
  const counts = markers.reduce((acc, m) => { acc[m.type] = (acc[m.type] || 0) + 1; return acc; }, {});
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {FILTER_OPTIONS.slice(1).map(({ key, label, color }) => (
        <div key={key} style={{ padding: '4px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '9999px', fontSize: '11px', display: 'flex', gap: '6px', alignItems: 'center' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color }} />
          <span style={{ color: '#94a3b8' }}>{counts[key] || 0} {label}</span>
        </div>
      ))}
    </div>
  );
};

const CityMap = () => {
  const [filter, setFilter] = useState('all');
  const [liveData, setLiveData] = useState({});

  useEffect(() => {
    const socket = getSocket();
    const handle = (payload) => {
      if (payload?.sensor) setLiveData(p => ({ ...p, [payload.sensor]: payload.reading_value }));
    };
    socket.on('sensor:update', handle);
    return () => socket.off('sensor:update', handle);
  }, []);

  const visible = filter === 'all' ? MARKERS : MARKERS.filter(m => m.type === filter);

  return (
    <div style={{ maxWidth: '1600px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: '#2563eb', marginBottom: '4px' }}>GEOSPATIAL INTELLIGENCE</p>
        <h1 className="page-title">Live City Map</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Real-time IoT device locations and infrastructure monitoring</p>
      </motion.div>

      {/* Controls */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '12px', fontWeight: 600 }}>
          <Filter size={14} /> FILTER:
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {FILTER_OPTIONS.map(({ key, label, color }) => (
            <motion.button
              key={key}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setFilter(key)}
              style={{
                padding: '6px 14px',
                borderRadius: '9999px',
                border: `1px solid ${filter === key ? color : 'rgba(255,255,255,0.08)'}`,
                background: filter === key ? `${color}20` : 'rgba(255,255,255,0.03)',
                color: filter === key ? color : '#64748b',
                fontSize: '12px',
                fontWeight: filter === key ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {label}
            </motion.button>
          ))}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#10b981', fontWeight: 600 }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', animation: 'statusPulse 2s infinite' }} />
          {visible.length} DEVICES VISIBLE
        </div>
      </motion.div>

      {/* Map + Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '16px' }}>
        {/* Leaflet Map */}
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }} className="card" style={{ overflow: 'hidden', height: '600px' }}>
          <MapContainer
            center={CITY_CENTER}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution=""
            />
            {visible.map(m => (
              <Marker key={m.id} position={[m.lat, m.lng]} icon={ICON_MAP[m.type]}>
                <Popup>
                  <div style={{ minWidth: '180px' }}>
                    <p style={{ fontWeight: 700, margin: '0 0 4px', color: '#f1f5f9', fontSize: '13px' }}>{m.name}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>{m.info}</p>
                    {liveData[m.type] && (
                      <p style={{ margin: '6px 0 0', fontSize: '11px', color: '#10b981', fontWeight: 600 }}>
                        Live: {liveData[m.type]}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </motion.div>

        {/* Sidebar: Device List */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '600px' }}>
          <div style={{ marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 2px' }}>Device List</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{visible.length} devices shown</p>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {visible.map((m, i) => {
              const opt = FILTER_OPTIONS.find(f => f.key === m.type);
              const color = opt?.color || '#64748b';
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = `${color}40`; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9', margin: 0, lineHeight: 1.3 }}>{m.name}</p>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', flexShrink: 0, marginTop: '4px' }} />
                  </div>
                  <p style={{ fontSize: '11px', color: '#64748b', margin: '3px 0 0' }}>{m.info}</p>
                  <div style={{ marginTop: '6px', display: 'inline-block', padding: '2px 8px', background: `${color}18`, borderRadius: '9999px', fontSize: '10px', fontWeight: 700, color, textTransform: 'uppercase' }}>
                    {m.type}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="label-xs" style={{ marginBottom: '8px' }}>Legend</p>
            <MapStats markers={MARKERS} filter={filter} />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default memo(CityMap);
