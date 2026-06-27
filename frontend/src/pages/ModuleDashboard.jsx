import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Car, Zap, Droplets, Trash2, HeartPulse, Wind, Shield,
  TrendingUp, TrendingDown, Activity, RefreshCw, Download
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadialBarChart, RadialBar
} from 'recharts';
import api from '../services/api';
import { getSocket } from '../services/socket';

const MODULE_CONFIG = {
  traffic: {
    label: 'Traffic Control',   icon: Car,       color: '#3b82f6',
    unit: 'mph',   desc: 'Real-time traffic flow monitoring and signal optimization',
    thresholds: { good: 60, warn: 40 },
    radarColor: '#3b82f6',
  },
  energy: {
    label: 'Energy Grid',       icon: Zap,       color: '#f59e0b',
    unit: 'kW',    desc: 'Power distribution and consumption analytics',
    thresholds: { good: 80, warn: 90 },
    radarColor: '#f59e0b',
  },
  water: {
    label: 'Water Supply',      icon: Droplets,  color: '#06b6d4',
    unit: '%',     desc: 'Water reservoir levels and pumping station status',
    thresholds: { good: 70, warn: 40 },
    radarColor: '#06b6d4',
  },
  waste: {
    label: 'Waste Management',  icon: Trash2,    color: '#10b981',
    unit: '%',     desc: 'Smart bin fill levels and collection route management',
    thresholds: { good: 70, warn: 85 },
    radarColor: '#10b981',
  },
  healthcare: {
    label: 'Healthcare',        icon: HeartPulse,color: '#8b5cf6',
    unit: 'beds',  desc: 'Hospital capacity and patient flow analytics',
    thresholds: { good: 50, warn: 80 },
    radarColor: '#8b5cf6',
  },
  environment: {
    label: 'Environment',       icon: Wind,      color: '#f97316',
    unit: 'AQI',   desc: 'Air quality, temperature and pollution monitoring',
    thresholds: { good: 50, warn: 100 },
    radarColor: '#f97316',
  },
  emergency: {
    label: 'Emergency',         icon: Shield,    color: '#ef4444',
    unit: 'alerts',desc: 'Emergency response network and incident tracking',
    thresholds: { good: 0, warn: 3 },
    radarColor: '#ef4444',
  },
};

const PERIODS = [
  { key: 'hourly',  label: '24h',    range: 24 },
  { key: 'daily',   label: '30 Days',range: 30 },
  { key: 'weekly',  label: '12 Wks', range: 12 },
  { key: 'monthly', label: '12 Mo',  range: 12 },
];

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

const ModuleDashboard = ({ module }) => {
  const cfg = MODULE_CONFIG[module] || MODULE_CONFIG.traffic;
  const [liveValue, setLiveValue]  = useState('—');
  const [period, setPeriod]        = useState('daily');
  const [chartData, setChartData]  = useState([]);
  const [loading, setLoading]      = useState(false);

  // Live socket
  useEffect(() => {
    const socket = getSocket();
    const handle = (payload) => {
      if (payload?.sensor === module) setLiveValue(payload.reading_value);
    };
    socket.on('sensor:update', handle);
    return () => socket.off('sensor:update', handle);
  }, [module]);

  // Historical data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const p = PERIODS.find(x => x.key === period);
      const res = await api.get(`/analytics/${module}/historical?period=${period}&range=${p?.range || 30}`);
      setChartData(res.data?.data || []);
    } catch {
      // Fallback mock
      const len = period === 'hourly' ? 24 : period === 'daily' ? 30 : 12;
      setChartData(Array.from({ length: len }, (_, i) => ({
        period: `T-${len - i}`,
        avg: Math.floor(Math.random() * 40) + 40,
        max: Math.floor(Math.random() * 20) + 70,
        min: Math.floor(Math.random() * 20) + 20,
      })));
    } finally {
      setLoading(false);
    }
  }, [module, period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const stats = useMemo(() => {
    if (!chartData.length) return { avg: '—', max: '—', min: '—' };
    const avgs = chartData.map(d => d.avg || 0);
    return {
      avg: (avgs.reduce((a, b) => a + b, 0) / avgs.length).toFixed(1),
      max: Math.max(...chartData.map(d => d.max || d.avg || 0)).toFixed(1),
      min: Math.min(...chartData.map(d => d.min || d.avg || 0)).toFixed(1),
    };
  }, [chartData]);

  return (
    <div style={{ maxWidth: '1400px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p className="label-xs" style={{ color: cfg.color, marginBottom: '4px' }}>CITY MODULE</p>
          <h1 className="page-title">{cfg.label}</h1>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>{cfg.desc}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={fetchData}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#94a3b8', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </motion.button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
        {[
          { label: 'Live Value',  value: liveValue,  suffix: cfg.unit, color: cfg.color },
          { label: 'Avg (Period)',value: stats.avg,   suffix: cfg.unit, color: '#94a3b8' },
          { label: 'Peak Max',    value: stats.max,   suffix: cfg.unit, color: '#ef4444' },
          { label: 'Min Low',     value: stats.min,   suffix: cfg.unit, color: '#10b981' },
        ].map(({ label, value, suffix, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="kpi-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: color }} />
            <p className="label-xs" style={{ margin: '0 0 8px' }}>{label}</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
              <span style={{ fontSize: '30px', fontWeight: 800, color: '#f8fafc' }}>{value}</span>
              <span style={{ fontSize: '13px', color: '#64748b' }}>{suffix}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Period Picker + Charts */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card" style={{ padding: '24px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Historical Trend</h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>Average · Maximum · Minimum readings</p>
          </div>
          <div className="tab-group" style={{ width: 'auto' }}>
            {PERIODS.map(p => (
              <button key={p.key} className={`tab-item ${period === p.key ? 'active' : ''}`} onClick={() => setPeriod(p.key)} style={{ padding: '6px 14px', fontSize: '12px' }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {loading
          ? <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
              <RefreshCw size={20} className="animate-spin" style={{ marginRight: '8px' }} /> Loading data…
            </div>
          : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`grad-${module}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={cfg.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={cfg.color} stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
                <Tooltip content={<ChartTip />} />
                <Legend />
                <Area type="monotone" dataKey="avg" stroke={cfg.color} strokeWidth={2} fill={`url(#grad-${module})`} dot={false} name={`Avg (${cfg.unit})`} />
                <Line type="monotone" dataKey="max" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Max" />
                <Line type="monotone" dataKey="min" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Min" />
              </AreaChart>
            </ResponsiveContainer>
          )
        }
      </motion.div>

      {/* Bar Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 16px' }}>Distribution Analysis</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData.slice(-15)} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#475569' }} />
            <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
            <Tooltip content={<ChartTip />} />
            <Bar dataKey="avg" fill={cfg.color} fillOpacity={0.8} radius={[4, 4, 0, 0]} name={`Avg (${cfg.unit})`} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default memo(ModuleDashboard);
