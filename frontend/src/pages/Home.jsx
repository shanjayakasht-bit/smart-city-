import React, { useState, useEffect, memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Car, Zap, Droplets, Trash2, HeartPulse, Shield,
  TrendingUp, TrendingDown, Minus,
  Activity, Cpu, Globe, Wind,
  AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { getSocket }  from '../services/socket';
import { useAlerts }  from '../context/AlertContext';
import EnergyChart    from '../components/EnergyChart';
import TrafficMap     from '../components/TrafficMap';

const spark = (n = 12) => Array.from({ length: n }, (_, i) => ({ i, v: Math.floor(Math.random() * 60) + 20 }));

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px' }}>
      <p style={{ color: '#64748b', marginBottom: '4px' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600, margin: '2px 0' }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
        </p>
      ))}
    </div>
  );
};

const KPICard = memo(({ title, value, unit, icon: Icon, color, trend, sub, delay }) => {
  const data = useMemo(() => spark(), []);
  const TI   = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="kpi-card"
      style={{ cursor: 'default' }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: color, borderRadius: '20px 20px 0 0', opacity: 0.8 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div style={{ padding: '10px', background: `${color}18`, borderRadius: '12px', color }}><Icon size={18} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', padding: '3px 8px', background: 'rgba(255,255,255,0.04)', borderRadius: '9999px', fontSize: '10px', fontWeight: 700, color: trend > 0 ? '#10b981' : trend < 0 ? '#ef4444' : '#64748b' }}>
          <TI size={11} />{Math.abs(trend || 0)}%
        </div>
      </div>
      <p className="label-xs" style={{ marginBottom: '4px' }}>{title}</p>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px', marginBottom: '2px' }}>
        <span style={{ fontSize: '28px', fontWeight: 800, color: '#f8fafc', lineHeight: 1 }}>{value === null || value === undefined ? '—' : value}</span>
        <span style={{ fontSize: '12px', color: '#64748b' }}>{unit}</span>
      </div>
      <p style={{ fontSize: '11px', color: '#475569', marginBottom: '14px' }}>{sub}</p>
      <div style={{ height: '32px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`g${title.replace(/\s/g,'')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0}   />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#g${title.replace(/\s/g,'')})`} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
});

const ActivityDot = ({ type }) => {
  const c = { info: '#38bdf8', warning: '#f59e0b', success: '#10b981', danger: '#ef4444' }[type] || '#64748b';
  return <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: c, flexShrink: 0, marginTop: '5px' }} />;
};

const INITIAL_ACTIVITY = [
  { id: 1, type: 'info',    msg: 'Water pump station B synced',               time: '2m ago'  },
  { id: 2, type: 'warning', msg: 'Energy load at 87% capacity',               time: '8m ago'  },
  { id: 3, type: 'success', msg: 'Traffic signal optimized — Central Ave',     time: '15m ago' },
  { id: 4, type: 'info',    msg: 'Healthcare census updated',                  time: '22m ago' },
  { id: 5, type: 'success', msg: 'Waste collection route completed',           time: '1h ago'  },
];

const Home = () => {
  const { activeAlerts, hasCritical, totalActive } = useAlerts();
  const [stats, setStats]     = useState({
    traffic:    { reading_value: '—' },
    energy:     { reading_value: '—' },
    water:      { reading_value: '—' },
    waste:      { reading_value: '—' },
    healthcare: { reading_value: '—' },
  });
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);

  useEffect(() => {
    const socket = getSocket();
    const handle = (payload) => {
      if (!payload?.sensor) return;
      setStats(p => ({ ...p, [payload.sensor]: { reading_value: payload.reading_value } }));
      setActivity(p => [{ id: Date.now(), type: 'info', msg: `Live: ${payload.sensor} → ${payload.reading_value}`, time: 'now' }, ...p.slice(0, 9)]);
    };
    socket.on('sensor:update', handle);
    return () => socket.off('sensor:update', handle);
  }, []);

  const healthBars = useMemo(() => [
    { name: 'Traffic',    val: 87, color: '#3b82f6' },
    { name: 'Energy',     val: 73, color: '#f59e0b' },
    { name: 'Water',      val: 91, color: '#06b6d4' },
    { name: 'Waste',      val: 62, color: '#10b981' },
    { name: 'Healthcare', val: 78, color: '#8b5cf6' },
  ], []);

  const overviewData = useMemo(() => {
    const hours = ['00','02','04','06','08','10','12','14','16','18','20','22'];
    return hours.map(h => ({
      time: `${h}:00`,
      energy:  Math.floor(Math.random() * 40) + 55,
      traffic: Math.floor(Math.random() * 50) + 25,
      water:   Math.floor(Math.random() * 20) + 70,
    }));
  }, []);

  return (
    <div style={{ maxWidth: '1600px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p className="label-xs" style={{ color: '#2563eb', marginBottom: '4px' }}>NEXUS COMMAND CENTER</p>
          <h1 className="page-title">City Overview</h1>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Real-time monitoring across all infrastructure modules</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: hasCritical ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.08)', border: `1px solid ${hasCritical ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.2)'}`, borderRadius: '10px' }}>
          <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: hasCritical ? '#ef4444' : '#10b981', animation: 'statusPulse 2s infinite' }} />
          <span style={{ fontSize: '12px', fontWeight: 700, color: hasCritical ? '#ef4444' : '#10b981' }}>
            {hasCritical ? `${totalActive} ACTIVE ALERTS` : 'ALL SYSTEMS NOMINAL'}
          </span>
        </div>
      </motion.div>

      {/* KPI Row — 6 columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '14px', marginBottom: '20px' }}>
        <KPICard title="Traffic Flow"    value={stats.traffic.reading_value}    unit="mph"  icon={Car}        color="#3b82f6" trend={4}   sub="Sector-1 Live"   delay={0}    />
        <KPICard title="Grid Load"       value={stats.energy.reading_value}     unit="kW"   icon={Zap}        color="#f59e0b" trend={-2}  sub="Substation A"    delay={0.05} />
        <KPICard title="Water Supply"    value={stats.water.reading_value}      unit="%"    icon={Droplets}   color="#06b6d4" trend={1}   sub="Main Reservoir"  delay={0.1}  />
        <KPICard title="Waste Level"     value={stats.waste.reading_value}      unit="%"    icon={Trash2}     color="#10b981" trend={-6}  sub="Sector 7 Bin"    delay={0.15} />
        <KPICard title="Hospital Beds"   value={stats.healthcare.reading_value} unit="avl"  icon={HeartPulse} color="#8b5cf6" trend={3}   sub="City General"    delay={0.2}  />
        <KPICard title="System Status"   value={hasCritical ? 'ALERT' : 'OK'}  unit=""     icon={Shield}     color={hasCritical ? '#ef4444' : '#10b981'} trend={0} sub="Emergency Net" delay={0.25} />
      </div>

      {/* Middle Row: Chart + Health */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '16px', marginBottom: '16px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>24-Hour System Overview</h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>Energy · Traffic · Water — hourly averages</p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              {[{ k: 'Energy', c: '#f59e0b' }, { k: 'Traffic', c: '#3b82f6' }, { k: 'Water', c: '#06b6d4' }].map(({ k, c }) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#64748b' }}>
                  <div style={{ width: '10px', height: '2px', background: c, borderRadius: '2px' }} />{k}
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={overviewData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                {[{ id: 'e', c: '#f59e0b' }, { id: 't', c: '#3b82f6' }, { id: 'w', c: '#06b6d4' }].map(({ id, c }) => (
                  <linearGradient key={id} id={`ov-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={c} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={c} stopOpacity={0}    />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="energy"  stroke="#f59e0b" strokeWidth={2} fill="url(#ov-e)" dot={false} name="Energy (kW)"   />
              <Area type="monotone" dataKey="traffic" stroke="#3b82f6" strokeWidth={2} fill="url(#ov-t)" dot={false} name="Traffic (mph)" />
              <Area type="monotone" dataKey="water"   stroke="#06b6d4" strokeWidth={2} fill="url(#ov-w)" dot={false} name="Water (%)"     />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 2px' }}>System Health</h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Module capacity scores</p>
          </div>
          {healthBars.map(({ name, val, color }, i) => (
            <motion.div key={name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.06 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>{name}</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color }}>{val}%</span>
              </div>
              <div className="progress-track">
                <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${val}%` }} transition={{ delay: 0.5 + i * 0.06, duration: 0.8 }} style={{ background: color }} />
              </div>
            </motion.div>
          ))}
          <div style={{ marginTop: 'auto', padding: '14px', background: 'rgba(37,99,235,0.08)', borderRadius: '12px', border: '1px solid rgba(37,99,235,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
              <Cpu size={13} color="#2563eb" />
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8' }}>AI Prediction</span>
            </div>
            <p style={{ fontSize: '13px', color: '#f1f5f9', fontWeight: 700, margin: 0 }}>Optimal Operations</p>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '1px 0 0' }}>Confidence 94% · Next: 2h</p>
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Traffic + Energy + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: '16px', marginBottom: '16px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Traffic Telemetry</h3>
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '3px 8px', borderRadius: '9999px' }}>LIVE</span>
          </div>
          <TrafficMap />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Energy Distribution</h3>
            <Zap size={15} color="#f59e0b" />
          </div>
          <EnergyChart />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Live Activity</h3>
            <Activity size={14} color="#64748b" />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
            {activity.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} style={{ display: 'flex', gap: '8px' }}>
                <ActivityDot type={item.type} />
                <div>
                  <p style={{ fontSize: '11px', color: '#cbd5e1', margin: 0, lineHeight: 1.4 }}>{item.msg}</p>
                  <p style={{ fontSize: '10px', color: '#475569', margin: '1px 0 0' }}>{item.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
        {/* Recent Alerts */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Recent Alerts</h3>
            <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 700 }}>{totalActive} ACTIVE</span>
          </div>
          {activeAlerts.length === 0
            ? <div style={{ display: 'flex', gap: '8px', color: '#475569', fontSize: '13px', alignItems: 'center' }}><CheckCircle size={15} color="#10b981" />No active alerts</div>
            : activeAlerts.slice(0, 4).map((a, i) => {
              const c = { info: '#38bdf8', warning: '#f59e0b', critical: '#ef4444', emergency: '#dc2626' }[a.severity] || '#64748b';
              return (
                <div key={a.id} style={{ display: 'flex', gap: '8px', padding: '8px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none', alignItems: 'flex-start' }}>
                  <AlertTriangle size={13} color={c} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>{a.alert_type}</p>
                    <p style={{ fontSize: '11px', color: '#64748b', margin: '1px 0 0' }}>{(a.message || '').substring(0, 50)}</p>
                  </div>
                </div>
              );
            })
          }
        </motion.div>

        {/* Environment */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>Environment</h3>
          {[
            { label: 'Air Quality Index', value: '42 AQI',  color: '#10b981' },
            { label: 'Temperature',       value: '28°C',    color: '#f59e0b' },
            { label: 'Humidity',          value: '67%',     color: '#06b6d4' },
            { label: 'Wind Speed',        value: '14 km/h', color: '#8b5cf6' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Wind size={12} color={color} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>{label}</span>
              </div>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9' }}>{value}</span>
            </div>
          ))}
        </motion.div>

        {/* Quick Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>Today's Summary</h3>
          {[
            { label: 'Sensors Online',    value: '127/134', icon: Globe,         color: '#10b981' },
            { label: 'Active Incidents',  value: String(totalActive), icon: AlertTriangle, color: '#ef4444' },
            { label: 'Avg Response Time', value: '4.2 min', icon: Clock,         color: '#f59e0b' },
            { label: 'Citizen Reports',   value: '23',      icon: Activity,      color: '#8b5cf6' },
          ].map(({ label, value, icon: I, color }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <I size={14} color={color} />
              </div>
              <span style={{ flex: 1, fontSize: '12px', color: '#64748b' }}>{label}</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9' }}>{value}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default memo(Home);
