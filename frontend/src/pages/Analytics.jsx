import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, BarChart2, Clock, RefreshCw } from 'lucide-react';
import api from '../services/api';

const SENSORS = [
    { key: 'traffic',    label: 'Traffic',    color: '#3b82f6', unit: 'mph' },
    { key: 'energy',     label: 'Energy',     color: '#f59e0b', unit: 'kW'  },
    { key: 'water',      label: 'Water',      color: '#06b6d4', unit: '%'   },
    { key: 'waste',      label: 'Waste',      color: '#10b981', unit: '%'   },
    { key: 'healthcare', label: 'Healthcare', color: '#a78bfa', unit: 'beds'},
];

const PERIODS = [
    { key: 'hourly',  label: 'Hourly',  range: 24  },
    { key: 'daily',   label: 'Daily',   range: 30  },
    { key: 'weekly',  label: 'Weekly',  range: 12  },
    { key: 'monthly', label: 'Monthly', range: 12  },
    { key: 'yearly',  label: 'Yearly',  range: null },
];

const StatCard = ({ label, value, unit, color }) => (
    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '14px', padding: '20px', border: '1px solid var(--glass-border)', textAlign: 'center' }}>
        <p style={{ margin: '0 0 8px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</p>
        <p style={{ margin: 0, fontSize: '28px', fontWeight: 900, color }}>{typeof value === 'number' ? value.toFixed(1) : '—'}</p>
        <p style={{ margin: '4px 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>{unit}</p>
    </div>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px 16px' }}>
            <p style={{ margin: '0 0 8px', fontSize: '11px', color: '#94a3b8' }}>{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ margin: '4px 0', fontSize: '13px', color: p.color, fontWeight: 600 }}>
                    {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
                </p>
            ))}
        </div>
    );
};

const Analytics = () => {
    const [sensor,   setSensor]   = useState('energy');
    const [period,   setPeriod]   = useState('daily');
    const [data,     setData]     = useState([]);
    const [loading,  setLoading]  = useState(false);
    const [error,    setError]    = useState('');

    const activeSensor = SENSORS.find((s) => s.key === sensor);
    const activePeriod = PERIODS.find((p) => p.key === period);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const params = { period };
            if (activePeriod?.range) params.range = activePeriod.range;
            const { data: res } = await api.get(`/analytics/${sensor}/historical`, { params });
            setData(res.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    }, [sensor, period, activePeriod]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const avg = data.reduce((s, d) => s + Number(d.avg_value), 0) / (data.length || 1);
    const max = data.reduce((m, d) => Math.max(m, Number(d.max_value)), 0);
    const min = data.reduce((m, d) => Math.min(m, Number(d.min_value || 9999)), Infinity);

    const chartData = data.map((d) => ({
        name:    String(d.bucket).substring(0, 10),
        avg:     parseFloat(Number(d.avg_value).toFixed(2)),
        max:     parseFloat(Number(d.max_value).toFixed(2)),
        min:     parseFloat(Number(d.min_value).toFixed(2)),
        count:   d.count,
    }));

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-cyan)', marginBottom: '8px' }}>
                        <BarChart2 size={16} />
                        <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.2em' }}>ANALYTICS ENGINE</span>
                    </div>
                    <h1 style={{ margin: 0, fontSize: '34px', fontWeight: 900, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Historical Analysis
                    </h1>
                </div>
                <button onClick={fetchData} disabled={loading}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px' }}>
                    <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
                    Refresh
                </button>
            </motion.div>

            {/* Sensor Selector */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
                {SENSORS.map((s) => (
                    <button key={s.key} onClick={() => setSensor(s.key)}
                        style={{ padding: '8px 20px', borderRadius: '30px', border: `1px solid ${sensor === s.key ? s.color : 'var(--glass-border)'}`,
                            background: sensor === s.key ? `${s.color}15` : 'transparent',
                            color: sensor === s.key ? s.color : 'var(--text-muted)', cursor: 'pointer', fontSize: '13px', fontWeight: 600, transition: 'all 0.2s' }}>
                        {s.label}
                    </button>
                ))}
            </div>

            {/* Period Selector */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '14px', border: '1px solid var(--glass-border)', width: 'fit-content' }}>
                {PERIODS.map((p) => (
                    <button key={p.key} onClick={() => setPeriod(p.key)}
                        style={{ padding: '8px 18px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 700, transition: 'all 0.2s',
                            background: period === p.key ? 'rgba(59,130,246,0.15)' : 'transparent',
                            color: period === p.key ? '#3b82f6' : 'var(--text-muted)' }}>
                        {p.label}
                    </button>
                ))}
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
                <StatCard label="Average"  value={avg}                    unit={activeSensor?.unit} color={activeSensor?.color} />
                <StatCard label="Peak Max" value={isFinite(max) ? max : 0} unit={activeSensor?.unit} color="#f43f5e" />
                <StatCard label="Min Low"  value={isFinite(min) ? min : 0} unit={activeSensor?.unit} color="#10b981" />
            </div>

            {/* Chart */}
            <div className="glass-panel" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700 }}>
                            {activeSensor?.label} — {activePeriod?.label} Averages
                        </h3>
                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                            {data.length} data points · {activeSensor?.unit}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
                        <Clock size={12} />
                        Last updated: {new Date().toLocaleTimeString()}
                    </div>
                </div>

                {error && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#f43f5e', fontSize: '14px' }}>{error}</div>
                )}

                {loading && (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading analytics…</div>
                )}

                {!loading && !error && chartData.length > 0 && (
                    <div style={{ height: '380px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%"  stopColor={activeSensor?.color} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={activeSensor?.color} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} unit={` ${activeSensor?.unit}`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                                <Area type="monotone" dataKey="avg" name="Average" stroke={activeSensor?.color} fill="url(#colorAvg)" strokeWidth={2} dot={false} />
                                <Area type="monotone" dataKey="max" name="Max"     stroke="#f43f5e" fill="none" strokeWidth={1} strokeDasharray="4 4" dot={false} />
                                <Area type="monotone" dataKey="min" name="Min"     stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {!loading && !error && chartData.length === 0 && (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                        No data available. Start the simulation scripts to generate readings.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Analytics;
