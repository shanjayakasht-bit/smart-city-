import React, { useState, useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import {
  Brain, TrendingUp, AlertTriangle, CheckCircle,
  Car, Zap, Droplets, Trash2, HeartPulse, Wind,
  RefreshCw, Info, ArrowUp, ArrowDown
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend
} from 'recharts';

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px' }}>
      <p style={{ color: '#64748b', marginBottom: '4px' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#f1f5f9', fontWeight: 600, margin: '2px 0' }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
        </p>
      ))}
    </div>
  );
};

const ConfidenceBar = ({ value, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
    <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '9999px', overflow: 'hidden' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, delay: 0.5 }}
        style={{ height: '100%', background: color, borderRadius: '9999px' }}
      />
    </div>
    <span style={{ fontSize: '12px', fontWeight: 700, color, minWidth: '36px' }}>{value}%</span>
  </div>
);

const PREDICTIONS = [
  {
    id: 1, module: 'Traffic', icon: Car, color: '#3b82f6',
    prediction: 'Peak congestion expected at 08:30–09:15 AM on Central Boulevard',
    confidence: 91, trend: 'up', impact: 'high',
    actions: ['Activate alternate route advisory', 'Adjust signal timings on Route B'],
    forecastData: [
      { time: '6AM', actual: 32, predicted: 35 },
      { time: '7AM', actual: 54, predicted: 58 },
      { time: '8AM', actual: 78, predicted: 82 },
      { time: '9AM', actual: 65, predicted: 70 },
      { time: '10AM', actual: null, predicted: 48 },
      { time: '11AM', actual: null, predicted: 42 },
    ],
  },
  {
    id: 2, module: 'Energy', icon: Zap, color: '#f59e0b',
    prediction: 'Grid load will peak at 94 kW between 6–8 PM due to evening demand',
    confidence: 87, trend: 'up', impact: 'medium',
    actions: ['Pre-charge storage units by 4 PM', 'Alert Substation B operators'],
    forecastData: [
      { time: '12PM', actual: 71, predicted: 73 },
      { time: '2PM',  actual: 68, predicted: 70 },
      { time: '4PM',  actual: 75, predicted: 78 },
      { time: '6PM',  actual: null, predicted: 94 },
      { time: '8PM',  actual: null, predicted: 88 },
      { time: '10PM', actual: null, predicted: 62 },
    ],
  },
  {
    id: 3, module: 'Water', icon: Droplets, color: '#06b6d4',
    prediction: 'Water demand surge of 18% projected for Friday due to holiday weekend',
    confidence: 79, trend: 'up', impact: 'low',
    actions: ['Increase reservoir output 6 hours early', 'Test backup pumps by Thursday'],
    forecastData: [
      { time: 'Mon', actual: 84, predicted: 86 },
      { time: 'Tue', actual: 82, predicted: 83 },
      { time: 'Wed', actual: 80, predicted: 81 },
      { time: 'Thu', actual: null, predicted: 88 },
      { time: 'Fri', actual: null, predicted: 98 },
      { time: 'Sat', actual: null, predicted: 92 },
    ],
  },
  {
    id: 4, module: 'Healthcare', icon: HeartPulse, color: '#8b5cf6',
    prediction: 'Flu season uptick — hospital admissions may increase 23% next week',
    confidence: 72, trend: 'up', impact: 'high',
    actions: ['Pre-stock medication inventory', 'Schedule additional staff shifts'],
    forecastData: [
      { time: 'W1', actual: 142, predicted: 145 },
      { time: 'W2', actual: 138, predicted: 140 },
      { time: 'W3', actual: 151, predicted: 153 },
      { time: 'W4', actual: null, predicted: 185 },
    ],
  },
  {
    id: 5, module: 'Waste', icon: Trash2, color: '#10b981',
    prediction: 'Bins in Sector 3 will reach capacity by tomorrow 6 AM',
    confidence: 94, trend: 'up', impact: 'medium',
    actions: ['Dispatch collection vehicle tonight at 11 PM', 'Notify Sector 3 teams'],
    forecastData: [
      { time: '10AM', actual: 44, predicted: 46 },
      { time: '2PM',  actual: 61, predicted: 64 },
      { time: '6PM',  actual: 78, predicted: 79 },
      { time: '10PM', actual: null, predicted: 88 },
      { time: '6AM',  actual: null, predicted: 100 },
    ],
  },
  {
    id: 6, module: 'Environment', icon: Wind, color: '#f97316',
    prediction: 'AQI may exceed 100 tomorrow afternoon due to northerly wind pattern',
    confidence: 68, trend: 'up', impact: 'high',
    actions: ['Issue air quality advisory', 'Restrict heavy vehicle traffic 12–4 PM'],
    forecastData: [
      { time: 'Morning', actual: 42, predicted: 44 },
      { time: 'Noon',    actual: 58, predicted: 61 },
      { time: 'Evening', actual: null, predicted: 105 },
      { time: 'Night',   actual: null, predicted: 88 },
    ],
  },
];

const radarData = [
  { subject: 'Traffic',    A: 91, fullMark: 100 },
  { subject: 'Energy',     A: 87, fullMark: 100 },
  { subject: 'Water',      A: 79, fullMark: 100 },
  { subject: 'Healthcare', A: 72, fullMark: 100 },
  { subject: 'Waste',      A: 94, fullMark: 100 },
  { subject: 'Environment',A: 68, fullMark: 100 },
];

const IMPACT_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

const PredictionCard = memo(({ pred, delay }) => {
  const [open, setOpen] = useState(false);
  const ic = IMPACT_COLORS[pred.impact];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card"
      style={{ padding: '24px', cursor: 'pointer' }}
      onClick={() => setOpen(o => !o)}
    >
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{ padding: '12px', background: `${pred.color}18`, borderRadius: '12px', color: pred.color, flexShrink: 0 }}>
          <pred.icon size={20} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', gap: '12px' }}>
            <div>
              <p className="label-xs" style={{ color: pred.color, marginBottom: '4px' }}>{pred.module.toUpperCase()} MODULE</p>
              <p style={{ fontSize: '13px', color: '#f1f5f9', fontWeight: 500, lineHeight: 1.5, margin: 0 }}>{pred.prediction}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end', flexShrink: 0 }}>
              <span style={{ padding: '3px 10px', background: `${ic}18`, color: ic, borderRadius: '9999px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
                {pred.impact} impact
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Brain size={13} color="#64748b" />
            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Confidence</span>
          </div>
          <ConfidenceBar value={pred.confidence} color={pred.color} />
        </div>
      </div>

      {/* Expanded */}
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '20px' }}>
            {/* Forecast Chart */}
            <div>
              <p className="label-xs" style={{ marginBottom: '10px' }}>Forecast vs Actual</p>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={pred.forecastData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
                  <Tooltip content={<ChartTip />} />
                  <Line type="monotone" dataKey="actual"    stroke={pred.color} strokeWidth={2} dot={{ r: 3 }} name="Actual"    connectNulls={false} />
                  <Line type="monotone" dataKey="predicted" stroke={pred.color} strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} name="Predicted" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Recommended Actions */}
            <div>
              <p className="label-xs" style={{ marginBottom: '10px' }}>AI Recommendations</p>
              {pred.actions.map((a, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <CheckCircle size={13} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: 1.4 }}>{a}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      <p style={{ fontSize: '11px', color: '#334155', margin: '12px 0 0', textAlign: 'right' }}>
        {open ? 'Click to collapse ▲' : 'Click to expand ▼'}
      </p>
    </motion.div>
  );
});

const AIInsights = () => {
  const avgConfidence = Math.round(PREDICTIONS.reduce((a, p) => a + p.confidence, 0) / PREDICTIONS.length);

  return (
    <div style={{ maxWidth: '1400px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: '#8b5cf6', marginBottom: '4px' }}>MACHINE LEARNING ENGINE</p>
        <h1 className="page-title">AI Insights & Predictions</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
          Predictive analytics across all city modules — updated every 15 minutes
        </p>
      </motion.div>

      {/* Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
        {[
          { label: 'Avg Confidence',  value: `${avgConfidence}%`,      color: '#8b5cf6', icon: Brain },
          { label: 'Active Forecasts',value: String(PREDICTIONS.length),color: '#3b82f6', icon: TrendingUp },
          { label: 'High Impact',     value: String(PREDICTIONS.filter(p=>p.impact==='high').length), color: '#ef4444', icon: AlertTriangle },
          { label: 'Resolved Today',  value: '7',                       color: '#10b981', icon: CheckCircle },
        ].map(({ label, value, color, icon: Icon }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="kpi-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: color, borderRadius: '20px 20px 0 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ padding: '10px', background: `${color}18`, borderRadius: '12px', color }}><Icon size={18} /></div>
            </div>
            <p className="label-xs" style={{ margin: '14px 0 4px' }}>{label}</p>
            <p style={{ fontSize: '28px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Radar + Prediction Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Radar Chart */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' }}>Confidence Radar</h3>
          <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 16px' }}>AI accuracy per module</p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Radar name="Confidence" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: '8px', padding: '12px', background: 'rgba(139,92,246,0.08)', borderRadius: '10px', border: '1px solid rgba(139,92,246,0.2)' }}>
            <p style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 600, margin: '0 0 2px' }}>Model Version 3.4.1</p>
            <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>Trained on 18 months of city data · Last updated 2h ago</p>
          </div>
        </motion.div>

        {/* Prediction Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {PREDICTIONS.map((pred, i) => (
            <PredictionCard key={pred.id} pred={pred} delay={0.25 + i * 0.06} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default memo(AIInsights);
