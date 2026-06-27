import React, { useState, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, MapPin, Clock, CheckCircle, XCircle, Search, RefreshCw, Navigation } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const LOTS = [
  { id: 'P1', name: 'Central Plaza',    location: 'MG Road',        total: 200, occupied: 142, floors: 4, pricePerHour: 30, type: 'multi-level', ev: true  },
  { id: 'P2', name: 'Tech Park North',  location: 'Sector 5',       total: 350, occupied: 298, floors: 5, pricePerHour: 25, type: 'multi-level', ev: true  },
  { id: 'P3', name: 'Market Square',    location: 'Old City',       total: 80,  occupied: 79,  floors: 1, pricePerHour: 20, type: 'surface',     ev: false },
  { id: 'P4', name: 'Hospital Annex',   location: 'Health District', total: 120, occupied: 65,  floors: 2, pricePerHour: 15, type: 'multi-level', ev: false },
  { id: 'P5', name: 'Stadium Gate',     location: 'Sports Complex',  total: 500, occupied: 112, floors: 1, pricePerHour: 20, type: 'surface',     ev: true  },
  { id: 'P6', name: 'Airport Transit',  location: 'Terminal Zone',   total: 250, occupied: 188, floors: 3, pricePerHour: 50, type: 'multi-level', ev: true  },
];

const occupancyHourly = [
  { h: '6AM', occ: 15 }, { h: '7AM', occ: 32 }, { h: '8AM', occ: 68 },
  { h: '9AM', occ: 85 }, { h: '10AM',occ: 82 }, { h: '11AM',occ: 77 },
  { h: '12PM',occ: 90 }, { h: '1PM', occ: 88 }, { h: '2PM', occ: 79 },
  { h: '3PM', occ: 72 }, { h: '4PM', occ: 80 }, { h: '5PM', occ: 95 },
  { h: '6PM', occ: 88 }, { h: '7PM', occ: 70 }, { h: '8PM', occ: 55 },
  { h: '9PM', occ: 38 },
];

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px' }}>
      <p style={{ color: '#64748b', marginBottom: '4px' }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color || '#f1f5f9', fontWeight: 600, margin: '2px 0' }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

const LotCard = memo(({ lot, onSelect, selected }) => {
  const pct    = Math.round((lot.occupied / lot.total) * 100);
  const avail  = lot.total - lot.occupied;
  const status = pct >= 95 ? 'full' : pct >= 75 ? 'busy' : 'available';
  const sColor = status === 'full' ? '#ef4444' : status === 'busy' ? '#f59e0b' : '#10b981';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="card"
      onClick={() => onSelect(lot.id === selected ? null : lot.id)}
      style={{ padding: '20px', cursor: 'pointer', border: `1px solid ${selected === lot.id ? '#2563eb' : 'rgba(255,255,255,0.06)'}`, borderLeft: `3px solid ${sColor}` }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 3px' }}>{lot.name}</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748b' }}>
            <MapPin size={11} />{lot.location}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#f1f5f9', lineHeight: 1 }}>{avail}</div>
          <div style={{ fontSize: '10px', color: '#64748b' }}>slots free</div>
        </div>
      </div>

      {/* Occupancy bar */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
          <span>{pct}% full</span>
          <span>{lot.occupied}/{lot.total}</span>
        </div>
        <div className="progress-track">
          <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} style={{ background: sColor }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <span style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.05)', color: '#94a3b8', borderRadius: '9999px', fontSize: '10px' }}>{lot.floors}F</span>
        <span style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.05)', color: '#94a3b8', borderRadius: '9999px', fontSize: '10px' }}>₹{lot.pricePerHour}/hr</span>
        {lot.ev && <span style={{ padding: '2px 8px', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '9999px', fontSize: '10px', fontWeight: 600 }}>⚡ EV</span>}
        <span style={{ padding: '2px 8px', background: `${sColor}18`, color: sColor, borderRadius: '9999px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', marginLeft: 'auto' }}>{status}</span>
      </div>
    </motion.div>
  );
});

const SmartParking = () => {
  const [search,   setSearch]   = useState('');
  const [selected, setSelected] = useState(null);
  const [filter,   setFilter]   = useState('all');

  const filtered = useMemo(() => LOTS.filter(l => {
    const q = search.toLowerCase();
    const matchQ = !q || l.name.toLowerCase().includes(q) || l.location.toLowerCase().includes(q);
    const pct = (l.occupied / l.total) * 100;
    const matchF = filter === 'all' || (filter === 'available' && pct < 90) || (filter === 'ev' && l.ev) || (filter === 'full' && pct >= 90);
    return matchQ && matchF;
  }), [search, filter]);

  const totals = useMemo(() => ({
    total: LOTS.reduce((a, l) => a + l.total, 0),
    occupied: LOTS.reduce((a, l) => a + l.occupied, 0),
  }), []);

  const pieData = LOTS.map(l => ({ name: l.name, value: l.occupied }));
  const selectedLot = LOTS.find(l => l.id === selected);

  return (
    <div style={{ maxWidth: '1400px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: '#3b82f6', marginBottom: '4px' }}>SMART MOBILITY</p>
        <h1 className="page-title">Smart Parking</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Real-time parking availability across {LOTS.length} city lots</p>
      </motion.div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
        {[
          { label: 'Total Capacity',  value: totals.total,                         color: '#3b82f6', icon: Car  },
          { label: 'Currently Parked',value: totals.occupied,                       color: '#f59e0b', icon: Car  },
          { label: 'Available Now',   value: totals.total - totals.occupied,         color: '#10b981', icon: CheckCircle },
          { label: 'EV Stations',     value: LOTS.filter(l => l.ev).length * 8,     color: '#10b981', icon: Navigation  },
        ].map(({ label, value, color, icon: Icon }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="kpi-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: color }} />
            <div style={{ padding: '10px', background: `${color}18`, borderRadius: '12px', color, width: 'fit-content', marginBottom: '14px' }}><Icon size={18} /></div>
            <p className="label-xs" style={{ margin: '0 0 4px' }}>{label}</p>
            <p style={{ fontSize: '26px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '16px' }}>
        {/* Left: Lot list */}
        <div>
          {/* Search + Filter */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search parking lots…"
                style={{ width: '100%', padding: '9px 12px 9px 34px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f1f5f9', fontSize: '13px', outline: 'none', fontFamily: 'inherit' }}
              />
            </div>
            {['all', 'available', 'ev', 'full'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ padding: '8px 14px', borderRadius: '8px', border: `1px solid ${filter === f ? '#2563eb' : 'rgba(255,255,255,0.08)'}`, background: filter === f ? 'rgba(37,99,235,0.15)' : 'transparent', color: filter === f ? '#60a5fa' : '#64748b', fontSize: '12px', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' }}>
                {f}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filtered.map((lot, i) => (
              <motion.div key={lot.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06 }}>
                <LotCard lot={lot} selected={selected} onSelect={setSelected} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Detail panel */}
          <AnimatePresence mode="wait">
            {selectedLot ? (
              <motion.div key={selectedLot.id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>{selectedLot.name}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                  {[
                    { l: 'Location', v: selectedLot.location },
                    { l: 'Type',     v: selectedLot.type },
                    { l: 'Floors',   v: `${selectedLot.floors} floors` },
                    { l: 'Rate',     v: `₹${selectedLot.pricePerHour}/hour` },
                    { l: 'EV Charging', v: selectedLot.ev ? 'Available' : 'Not available' },
                  ].map(({ l, v }) => (
                    <div key={l} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{l}</span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9' }}>{v}</span>
                    </div>
                  ))}
                </div>
                <button style={{ width: '100%', padding: '10px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Navigation size={14} /> Get Directions
                </button>
              </motion.div>
            ) : (
              <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card" style={{ padding: '24px', textAlign: 'center' }}>
                <Car size={32} color="#334155" style={{ margin: '0 auto 10px' }} />
                <p style={{ fontSize: '13px', color: '#475569' }}>Select a parking lot to see details</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hourly Trend */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>Hourly Occupancy %</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={occupancyHourly} margin={{ top: 4, right: 4, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="h" tick={{ fontSize: 9, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 9, fill: '#475569' }} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="occ" fill="#3b82f6" fillOpacity={0.8} radius={[3, 3, 0, 0]} name="Occupancy %" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Distribution Pie */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' }}>Load Distribution</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 10px' }}>Occupied spots by lot</p>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<ChartTip />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default memo(SmartParking);
