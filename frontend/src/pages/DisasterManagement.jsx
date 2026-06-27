import React, { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, Waves, Wind, Zap, AlertTriangle, CheckCircle,
  MapPin, Radio, Users, Clock, PhoneCall, Shield,
  ChevronDown, ChevronUp, Activity
} from 'lucide-react';

const DISASTERS = [
  { id: 'fire',     label: 'Fire',           icon: Flame,         color: '#ef4444', active: true  },
  { id: 'flood',    label: 'Flood',           icon: Waves,         color: '#3b82f6', active: false },
  { id: 'cyclone',  label: 'Cyclone / Storm', icon: Wind,          color: '#8b5cf6', active: false },
  { id: 'power',    label: 'Power Outage',    icon: Zap,           color: '#f59e0b', active: false },
  { id: 'chemical', label: 'Chemical Leak',   icon: AlertTriangle, color: '#f97316', active: false },
];

const INCIDENTS = [
  { id: 1, type: 'fire', title: 'Building Fire — Sector 4', severity: 'critical', location: 'MG Road, Sector 4', teams: ['Fire Unit Alpha', 'Ambulance B-2'], status: 'responding', time: '14 min ago', desc: 'A 3-story commercial building is on fire. Two fire units dispatched. Road closure advisory issued.' },
  { id: 2, type: 'power', title: 'Grid Outage — Sector 7', severity: 'warning', location: 'Industrial Zone, Sector 7', teams: ['Electrical Team C'], status: 'investigating', time: '32 min ago', desc: 'Partial grid failure affecting approximately 1,200 households. Backup generators activated.' },
  { id: 3, type: 'flood', title: 'Drainage Overflow — Sector 2', severity: 'info', location: 'Canal Road, Sector 2', status: 'monitoring', time: '1h ago', desc: 'Minor drainage overflow following heavy rainfall. Pumping crews on standby.' },
];

const RESPONSE_TEAMS = [
  { id: 1, name: 'Fire Unit Alpha', type: 'Fire & Rescue', status: 'deployed', location: 'MG Road', icon: Flame, color: '#ef4444' },
  { id: 2, name: 'Ambulance B-2',   type: 'Medical',       status: 'deployed', location: 'MG Road', icon: Activity, color: '#8b5cf6' },
  { id: 3, name: 'Police Unit 12',  type: 'Police',        status: 'standby',  location: 'Base',    icon: Shield, color: '#3b82f6' },
  { id: 4, name: 'Flood Response A',type: 'Flood Control',  status: 'standby',  location: 'Base',    icon: Waves, color: '#06b6d4' },
  { id: 5, name: 'Electrical Team C',type:'Utilities',      status: 'deployed', location: 'Sector 7',icon: Zap, color: '#f59e0b' },
];

const EVAC_ROUTES = [
  { from: 'Sector 4 (affected)', to: 'Community Hall — West', capacity: 800, current: 342 },
  { from: 'MG Road area',        to: 'School Ground — North',  capacity: 500, current: 127 },
];

const SEV_COLORS = { critical: '#ef4444', warning: '#f59e0b', info: '#38bdf8' };

const IncidentCard = memo(({ inc }) => {
  const [expanded, setExpanded] = useState(false);
  const c = SEV_COLORS[inc.severity];
  return (
    <motion.div
      layout
      className="card"
      style={{ padding: '20px', cursor: 'pointer', borderLeft: `3px solid ${c}` }}
      onClick={() => setExpanded(o => !o)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ padding: '2px 8px', background: `${c}18`, color: c, borderRadius: '9999px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{inc.severity}</span>
            <span style={{ fontSize: '10px', color: '#475569' }}>{inc.time}</span>
          </div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' }}>{inc.title}</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#64748b' }}>
            <MapPin size={12} />
            {inc.location}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          <span style={{ padding: '3px 10px', background: inc.status === 'responding' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', color: inc.status === 'responding' ? '#ef4444' : '#f59e0b', borderRadius: '9999px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
            {inc.status}
          </span>
          {expanded ? <ChevronUp size={16} color="#475569" /> : <ChevronDown size={16} color="#475569" />}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div style={{ paddingTop: '16px', marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.6, marginBottom: '12px' }}>{inc.desc}</p>
              {inc.teams && (
                <div>
                  <p className="label-xs" style={{ marginBottom: '6px' }}>Response Teams</p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {inc.teams.map(t => (
                      <span key={t} style={{ padding: '4px 10px', background: 'rgba(37,99,235,0.1)', color: '#60a5fa', borderRadius: '9999px', fontSize: '11px', fontWeight: 600 }}>{t}</span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                <button style={{ flex: 1, padding: '8px', borderRadius: '8px', background: '#ef4444', color: 'white', border: 'none', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <PhoneCall size={13} /> Dispatch Team
                </button>
                <button style={{ flex: 1, padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  Mark Resolved
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

const DisasterManagement = () => {
  const [activeDisaster, setActiveDisaster] = useState('fire');

  return (
    <div style={{ maxWidth: '1400px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: '#ef4444', marginBottom: '4px' }}>EMERGENCY OPERATIONS CENTER</p>
        <h1 className="page-title">Disaster Management</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Real-time emergency response, coordination, and resource dispatch</p>
      </motion.div>

      {/* Disaster Type Selector */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {DISASTERS.map((d, i) => (
          <motion.button
            key={d.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveDisaster(d.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 18px', borderRadius: '10px', cursor: 'pointer',
              border: `1px solid ${activeDisaster === d.id ? d.color : 'rgba(255,255,255,0.08)'}`,
              background: activeDisaster === d.id ? `${d.color}18` : 'rgba(255,255,255,0.03)',
              color: activeDisaster === d.id ? d.color : '#64748b',
              fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
            }}
          >
            <d.icon size={16} />
            {d.label}
            {d.active && (
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444', animation: 'statusPulse 1.5s infinite' }} />
            )}
          </motion.button>
        ))}
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
        {[
          { label: 'Active Incidents',  value: '3',       color: '#ef4444', icon: AlertTriangle },
          { label: 'Teams Deployed',    value: '3/5',     color: '#f59e0b', icon: Users         },
          { label: 'Avg Response Time', value: '4.2 min', color: '#10b981', icon: Clock         },
          { label: 'Affected Citizens', value: '~1,450',  color: '#8b5cf6', icon: Users         },
        ].map(({ label, value, color, icon: Icon }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07 }} className="kpi-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: color }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ padding: '10px', background: `${color}18`, borderRadius: '12px', color }}><Icon size={18} /></div>
            </div>
            <p className="label-xs" style={{ margin: '14px 0 4px' }}>{label}</p>
            <p style={{ fontSize: '26px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '16px' }}>
        {/* Incidents */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Active Incidents</h3>
          {INCIDENTS.map((inc, i) => (
            <motion.div key={inc.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }}>
              <IncidentCard inc={inc} />
            </motion.div>
          ))}

          {/* Evacuation Routes */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="card" style={{ padding: '24px', marginTop: '4px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 16px' }}>Evacuation Routes</h3>
            {EVAC_ROUTES.map((r, i) => (
              <div key={i} style={{ marginBottom: i < EVAC_ROUTES.length - 1 ? '16px' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>{r.from}</p>
                    <p style={{ fontSize: '11px', color: '#64748b', margin: '1px 0 0' }}>→ {r.to}</p>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#10b981' }}>{r.current}/{r.capacity}</span>
                </div>
                <div className="progress-track">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${(r.current / r.capacity) * 100}%` }}
                    transition={{ duration: 1 }}
                    style={{ background: r.current / r.capacity > 0.7 ? '#ef4444' : '#10b981' }}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Panel: Teams + Broadcast */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Response Teams */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>Response Teams</h3>
            {RESPONSE_TEAMS.map((team) => (
              <div key={team.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${team.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <team.icon size={15} color={team.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{team.name}</p>
                  <p style={{ fontSize: '10px', color: '#64748b', margin: '1px 0 0' }}>{team.location}</p>
                </div>
                <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: 700, background: team.status === 'deployed' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: team.status === 'deployed' ? '#ef4444' : '#10b981' }}>
                  {team.status}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Emergency Broadcast */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <Radio size={18} color="#ef4444" />
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Emergency Broadcast</h3>
            </div>
            <textarea
              placeholder="Type emergency message to broadcast to all units and citizens…"
              rows={4}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px', color: '#f1f5f9', fontSize: '13px', padding: '12px',
                resize: 'none', outline: 'none', fontFamily: 'inherit', marginBottom: '10px',
              }}
            />
            <button style={{ width: '100%', padding: '10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <Radio size={15} /> BROADCAST NOW
            </button>
          </motion.div>

          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>Quick Actions</h3>
            {[
              { label: 'Activate NDRF Protocol', color: '#ef4444' },
              { label: 'Issue City-wide Alert',  color: '#f59e0b' },
              { label: 'Deploy Medical Surge',   color: '#8b5cf6' },
              { label: 'Declare State of Emergency', color: '#dc2626' },
            ].map(({ label, color }) => (
              <button key={label} style={{ width: '100%', padding: '10px', background: `${color}10`, color, border: `1px solid ${color}30`, borderRadius: '8px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', marginBottom: '8px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={13} /> {label}
              </button>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default memo(DisasterManagement);
