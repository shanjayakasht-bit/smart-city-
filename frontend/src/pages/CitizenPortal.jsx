import React, { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, MapPin, Camera, Send, CheckCircle, Clock, AlertTriangle, MessageSquare, Phone, ChevronRight } from 'lucide-react';

const CATEGORIES = [
  { key: 'road',      label: 'Road Damage',     color: '#f59e0b' },
  { key: 'light',     label: 'Street Light',    color: '#fbbf24' },
  { key: 'water',     label: 'Water Leak',      color: '#06b6d4' },
  { key: 'waste',     label: 'Garbage',         color: '#10b981' },
  { key: 'traffic',   label: 'Traffic Issue',   color: '#3b82f6' },
  { key: 'crime',     label: 'Safety/Crime',    color: '#ef4444' },
  { key: 'other',     label: 'Other',           color: '#8b5cf6' },
];

const MY_COMPLAINTS = [
  { id: 'SC-2341', category: 'road',  title: 'Pothole on MG Road', status: 'resolved',    date: '2026-06-20', update: 'Repair completed by PWD team.' },
  { id: 'SC-2367', category: 'light', title: 'Street light broken', status: 'in_progress', date: '2026-06-23', update: 'Work order issued. Expected: 2 days.' },
  { id: 'SC-2389', category: 'water', title: 'Water pipe leaking',  status: 'pending',     date: '2026-06-25', update: 'Complaint received. Under review.' },
];

const STATUS_MAP = {
  resolved:    { color: '#10b981', label: 'Resolved',     icon: CheckCircle  },
  in_progress: { color: '#f59e0b', label: 'In Progress',  icon: Clock        },
  pending:     { color: '#64748b', label: 'Pending',      icon: AlertTriangle},
};

const NEARBY = [
  { name: 'City General Hospital', dist: '0.8 km', phone: '108', type: 'hospital',  color: '#8b5cf6' },
  { name: 'Central Police Station',dist: '1.2 km', phone: '100', type: 'police',   color: '#3b82f6' },
  { name: 'Fire Station Alpha',    dist: '2.1 km', phone: '101', type: 'fire',     color: '#ef4444' },
  { name: 'Water Helpline',        dist: '—',      phone: '1800-XXX-YYY', type: 'water', color: '#06b6d4' },
];

const CitizenPortal = () => {
  const [tab,        setTab]        = useState('report');
  const [category,   setCategory]   = useState('');
  const [title,      setTitle]      = useState('');
  const [desc,       setDesc]       = useState('');
  const [location,   setLocation]   = useState('');
  const [submitted,  setSubmitted]  = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!category || !title || !desc) return;
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setCategory(''); setTitle(''); setDesc(''); setLocation('');
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: '#10b981', marginBottom: '4px' }}>COMMUNITY ENGAGEMENT</p>
        <h1 className="page-title">Citizen Portal</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Report issues, track complaints, and access emergency services</p>
      </motion.div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '4px', width: 'fit-content', marginBottom: '20px' }}>
        {[{ k: 'report', l: 'Report Issue' }, { k: 'track', l: 'My Complaints' }, { k: 'sos', l: 'Emergency SOS' }, { k: 'nearby', l: 'Nearby Services' }].map(({ k, l }) => (
          <button key={k} onClick={() => setTab(k)}
            style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', background: tab === k ? '#1e293b' : 'transparent', color: tab === k ? '#f1f5f9' : '#64748b', fontSize: '13px', fontWeight: tab === k ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s' }}>
            {l}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Report Issue */}
        {tab === 'report' && (
          <motion.div key="report" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <AnimatePresence>
              {submitted && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ padding: '16px 20px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '12px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', color: '#10b981', fontSize: '14px', fontWeight: 600 }}>
                  <CheckCircle size={18} /> Your complaint has been submitted successfully! ID: SC-{Math.floor(Math.random()*1000)+2400}
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
              <motion.div className="card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 20px' }}>Report a Problem</h3>

                {/* Category */}
                <p className="label-xs" style={{ marginBottom: '10px' }}>Category</p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                  {CATEGORIES.map(c => (
                    <button key={c.key} onClick={() => setCategory(c.key)}
                      style={{ padding: '7px 14px', borderRadius: '9999px', border: `1px solid ${category === c.key ? c.color : 'rgba(255,255,255,0.1)'}`, background: category === c.key ? `${c.color}18` : 'transparent', color: category === c.key ? c.color : '#64748b', fontSize: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}>
                      {c.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <p className="label-xs" style={{ marginBottom: '6px' }}>Title</p>
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Brief description of the issue" required
                      style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '13px', outline: 'none', fontFamily: 'inherit' }}
                      onFocus={e => { e.target.style.borderColor = '#2563eb'; }} onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                    />
                  </div>
                  <div>
                    <p className="label-xs" style={{ marginBottom: '6px' }}>Description</p>
                    <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Detailed description of the problem…" rows={4} required
                      style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '13px', resize: 'none', outline: 'none', fontFamily: 'inherit' }}
                      onFocus={e => { e.target.style.borderColor = '#2563eb'; }} onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                    />
                  </div>
                  <div>
                    <p className="label-xs" style={{ marginBottom: '6px' }}>Location</p>
                    <div style={{ position: 'relative' }}>
                      <MapPin size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                      <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Enter address or landmark"
                        style={{ width: '100%', padding: '10px 14px 10px 34px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '13px', outline: 'none', fontFamily: 'inherit' }}
                      />
                    </div>
                  </div>
                  <button type="submit" style={{ padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '4px' }}>
                    <Send size={15} /> Submit Report
                  </button>
                </form>
              </motion.div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <motion.div className="card" style={{ padding: '20px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 14px' }}>City Stats</h3>
                  {[{ l: 'Complaints Resolved (Month)', v: '847', c: '#10b981' }, { l: 'Avg Resolution Time', v: '2.3 days', c: '#3b82f6' }, { l: 'Citizen Satisfaction', v: '4.2/5', c: '#f59e0b' }].map(({ l, v, c }) => (
                    <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{l}</span>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: c }}>{v}</span>
                    </div>
                  ))}
                </motion.div>
                <motion.div className="card" style={{ padding: '20px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#ef4444', margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Phone size={16} /> Emergency: 112
                  </h3>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }}>For life-threatening emergencies, call 112 immediately.</p>
                  <button style={{ width: '100%', padding: '10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                    🚨 Call Emergency
                  </button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {/* My Complaints */}
        {tab === 'track' && (
          <motion.div key="track" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {MY_COMPLAINTS.map((c, i) => {
                const s = STATUS_MAP[c.status];
                const cat = CATEGORIES.find(x => x.key === c.category);
                return (
                  <motion.div key={c.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                          <span className="mono" style={{ color: '#2563eb', fontSize: '12px' }}>{c.id}</span>
                          <span style={{ padding: '2px 8px', background: `${cat?.color || '#64748b'}18`, color: cat?.color || '#64748b', borderRadius: '9999px', fontSize: '10px', fontWeight: 700 }}>{cat?.label}</span>
                        </div>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' }}>{c.title}</h4>
                        <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>{c.update}</p>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', background: `${s.color}18`, color: s.color, borderRadius: '9999px', fontSize: '11px', fontWeight: 700 }}>
                          <s.icon size={12} />{s.label}
                        </div>
                        <p style={{ fontSize: '11px', color: '#475569', margin: '6px 0 0' }}>{c.date}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* SOS */}
        {tab === 'sos' && (
          <motion.div key="sos" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#ef4444', margin: '0 auto 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(239,68,68,0.5)', cursor: 'pointer', fontSize: '40px' }}>
                🚨
              </motion.div>
              <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>Emergency SOS</h2>
              <p style={{ color: '#64748b', marginBottom: '32px' }}>Press the button to contact emergency services immediately</p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {[{ n: '🚑 Ambulance', p: '108', c: '#8b5cf6' }, { n: '🚔 Police', p: '100', c: '#3b82f6' }, { n: '🚒 Fire', p: '101', c: '#ef4444' }].map(({ n, p, c }) => (
                  <div key={p} style={{ padding: '16px 24px', background: `${c}10`, border: `1px solid ${c}30`, borderRadius: '12px', textAlign: 'center', minWidth: '140px' }}>
                    <p style={{ fontSize: '18px', margin: '0 0 4px' }}>{n}</p>
                    <p style={{ fontSize: '24px', fontWeight: 800, color: c, margin: 0 }}>{p}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Nearby Services */}
        {tab === 'nearby' && (
          <motion.div key="nearby" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}>
              {NEARBY.map((s, i) => (
                <motion.div key={s.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' }}>{s.name}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#64748b' }}>
                        <MapPin size={12} /> {s.dist}
                      </div>
                    </div>
                    <div style={{ padding: '8px', background: `${s.color}18`, borderRadius: '10px', color: s.color }}>
                      <Phone size={16} />
                    </div>
                  </div>
                  <button style={{ width: '100%', padding: '9px', background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}30`, borderRadius: '8px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Phone size={13} /> {s.phone}
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default memo(CitizenPortal);
