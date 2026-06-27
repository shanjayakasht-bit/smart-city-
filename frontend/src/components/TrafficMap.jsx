import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Car, TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { getSocket } from '../services/socket';

const MAX_HISTORY = 20;

const STATUS = {
  free:    { label: 'Free Flow',  color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  slow:    { label: 'Slow',       color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  congested: { label: 'Congested', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  unknown: { label: 'Connecting…', color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
};

const getStatus = (s) => s === null ? 'unknown' : s >= 45 ? 'free' : s >= 20 ? 'slow' : 'congested';

const SpeedGauge = ({ speed, color }) => {
  const max   = 100;
  const pct   = Math.min((speed || 0) / max, 1);
  const angle = -135 + pct * 270;
  const r     = 46;
  const cx    = 60;
  const cy    = 60;
  const strokeLen = Math.PI * r * 1.5;
  const strokeDash = strokeLen;
  const strokeOff  = strokeLen * (1 - pct);

  return (
    <svg width="120" height="80" viewBox="0 0 120 90" style={{ overflow: 'visible' }}>
      {/* Track */}
      <path
        d={`M ${cx - r * Math.cos(Math.PI * 0.25)} ${cy + r * Math.sin(Math.PI * 0.25)} A ${r} ${r} 0 1 1 ${cx + r * Math.cos(Math.PI * 0.25)} ${cy + r * Math.sin(Math.PI * 0.25)}`}
        fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" strokeLinecap="round"
      />
      {/* Value */}
      <path
        d={`M ${cx - r * Math.cos(Math.PI * 0.25)} ${cy + r * Math.sin(Math.PI * 0.25)} A ${r} ${r} 0 1 1 ${cx + r * Math.cos(Math.PI * 0.25)} ${cy + r * Math.sin(Math.PI * 0.25)}`}
        fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${strokeLen * pct} ${strokeLen}`}
        style={{ transition: 'stroke-dasharray 0.8s ease' }}
      />
      {/* Needle */}
      <line
        x1={cx} y1={cy}
        x2={cx + (r - 10) * Math.cos((angle * Math.PI) / 180)}
        y2={cy + (r - 10) * Math.sin((angle * Math.PI) / 180)}
        stroke={color} strokeWidth="2" strokeLinecap="round"
        style={{ transition: 'all 0.8s ease' }}
      />
      <circle cx={cx} cy={cy} r="4" fill={color} />
      {/* Labels */}
      <text x="18" y="82" fontSize="9" fill="#475569" textAnchor="middle">0</text>
      <text x="102" y="82" fontSize="9" fill="#475569" textAnchor="middle">100</text>
    </svg>
  );
};

const ChartTip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', fontSize: '11px' }}>
      <span style={{ color: '#3b82f6', fontWeight: 700 }}>{payload[0]?.value} mph</span>
    </div>
  );
};

const TrafficMap = () => {
  const [speed,     setSpeed]     = useState(null);
  const [history,   setHistory]   = useState([]);
  const [connected, setConnected] = useState(false);
  const tickRef = useRef(0);

  useEffect(() => {
    const socket = getSocket();

    const handleUpdate = (payload) => {
      if (payload.sensor !== 'traffic') return;
      const val = Number(payload.reading_value);
      setSpeed(val);
      setHistory(prev => {
        const next = [...prev, { t: ++tickRef.current, v: val }];
        return next.slice(-MAX_HISTORY);
      });
      setConnected(true);
    };

    const onConnect    = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socket.on('sensor:update', handleUpdate);
    socket.on('connect',       onConnect);
    socket.on('disconnect',    onDisconnect);
    if (socket.connected) setConnected(true);

    return () => {
      socket.off('sensor:update', handleUpdate);
      socket.off('connect',       onConnect);
      socket.off('disconnect',    onDisconnect);
    };
  }, []);

  const st     = STATUS[getStatus(speed)];
  const trend  = history.length >= 3
    ? history[history.length - 1].v - history[history.length - 3].v
    : 0;
  const TrendIcon = trend > 2 ? TrendingUp : trend < -2 ? TrendingDown : Minus;
  const trendColor = trend > 2 ? '#10b981' : trend < -2 ? '#ef4444' : '#64748b';

  const chartData = history.map(h => ({ t: h.t, v: h.v }));

  return (
    <div>
      {/* Gauge + live speed */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'rgba(0,0,0,0.15)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '12px' }}>
        <SpeedGauge speed={speed} color={st.color} />

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '4px' }}>
            <motion.span
              key={speed}
              initial={{ scale: 1.2, color: '#ffffff' }}
              animate={{ scale: 1, color: st.color }}
              transition={{ duration: 0.4 }}
              style={{ fontSize: '36px', fontWeight: 900, lineHeight: 1 }}
            >
              {speed !== null ? speed : '—'}
            </motion.span>
            <span style={{ fontSize: '13px', color: '#64748b' }}>mph</span>
            <div style={{ marginLeft: '4px', color: trendColor }}><TrendIcon size={16} /></div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: st.bg, borderRadius: '9999px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: st.color, animation: connected ? 'statusPulse 2s infinite' : 'none' }} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: st.color }}>{st.label}</span>
            </div>
            {connected && <span style={{ fontSize: '10px', color: '#64748b' }}>LIVE</span>}
          </div>
        </div>
      </div>

      {/* History sparkline */}
      {chartData.length > 1 && (
        <div style={{ height: '80px', marginBottom: '12px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 2, right: 2, left: -30, bottom: 0 }}>
              <defs>
                <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={st.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={st.color} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" hide />
              <YAxis domain={[0, 100]} hide />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="v" stroke={st.color} strokeWidth={2} fill="url(#tg)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '8px' }}>
        {[
          { label: 'Peak Density', value: speed !== null && speed < 25 ? 'High (Sector-A)' : 'Normal',   color: speed !== null && speed < 25 ? '#ef4444' : '#10b981' },
          { label: 'Status',       value: connected ? 'Nexus Bridge Open' : 'Reconnecting…',             color: connected ? '#10b981' : '#f59e0b' },
          { label: 'Readings',     value: `${history.length} pts collected`,                              color: '#64748b' },
          { label: 'Avg Speed',    value: history.length ? `${Math.round(history.reduce((a,h)=>a+h.v,0)/history.length)} mph` : '—', color: '#94a3b8' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="label-xs" style={{ marginBottom: '3px' }}>{label}</p>
            <p style={{ fontSize: '12px', fontWeight: 600, color, margin: 0 }}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrafficMap;
