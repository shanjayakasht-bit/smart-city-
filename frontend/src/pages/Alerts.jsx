import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, CheckCircle, AlertTriangle, Zap, Bell, Clock, Filter } from 'lucide-react';
import api from '../services/api';
import { useAlerts } from '../context/AlertContext';
import { useAuth } from '../context/AuthContext';

const SEVERITY_CONFIG = {
    info:      { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',  icon: Bell,          label: 'Info'      },
    warning:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  icon: AlertTriangle, label: 'Warning'   },
    critical:  { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)',   icon: ShieldAlert,   label: 'Critical'  },
    emergency: { color: '#ef4444', bg: 'rgba(239,68,68,0.15)',  icon: Zap,           label: 'Emergency' },
};

const STATUS_CONFIG = {
    active:       { color: '#f43f5e', label: 'Active'       },
    acknowledged: { color: '#f59e0b', label: 'Acknowledged' },
    resolved:     { color: '#10b981', label: 'Resolved'     },
};

const AlertCard = ({ alert, canManage, onAction }) => {
    const sev    = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.info;
    const status = STATUS_CONFIG[alert.status]     || STATUS_CONFIG.active;
    const Icon   = sev.icon;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            style={{ display: 'flex', gap: '16px', padding: '20px', background: sev.bg, borderRadius: '14px', border: `1px solid ${sev.color}30`, alignItems: 'flex-start' }}
        >
            <div style={{ padding: '10px', background: `${sev.color}20`, borderRadius: '12px', color: sev.color, flexShrink: 0 }}>
                <Icon size={20} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                        <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '20px', background: `${sev.color}20`, color: sev.color, fontSize: '10px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
                            {sev.label}
                        </span>
                        <h4 style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: 700 }}>{alert.alert_type}</h4>
                        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>{alert.message}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', background: `${status.color}20`, color: status.color, fontSize: '10px', fontWeight: 700 }}>
                            {status.label}
                        </span>
                        <p style={{ margin: '6px 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                            {new Date(alert.created_at).toLocaleString()}
                        </p>
                    </div>
                </div>

                {alert.sensor_module && (
                    <p style={{ margin: '8px 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                        Sensor: {alert.sensor_module} · {alert.sensor_location}
                    </p>
                )}

                {canManage && alert.status !== 'resolved' && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        {alert.status === 'active' && (
                            <button onClick={() => onAction(alert.id, 'acknowledge')}
                                style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                                Acknowledge
                            </button>
                        )}
                        <button onClick={() => onAction(alert.id, 'resolve')}
                            style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.1)', color: '#10b981', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                            <CheckCircle size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            Resolve
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

const Alerts = () => {
    const { user }          = useAuth();
    const { activeAlerts }  = useAlerts();

    const [allAlerts,  setAllAlerts]  = useState([]);
    const [history,    setHistory]    = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [filterSev,  setFilterSev]  = useState('all');
    const [tab,        setTab]        = useState('active');

    const canManage = user?.role && ['admin','operator','emergency_officer'].includes(user.role);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [listRes, histRes] = await Promise.all([
                api.get('/alerts?limit=100'),
                api.get('/alerts/history?days=7'),
            ]);
            setAllAlerts(listRes.data.alerts  || []);
            setHistory(histRes.data.history   || []);
        } catch { /* silent */ }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handleAction = async (id, action) => {
        try {
            await api.patch(`/alerts/${id}/${action}`);
            fetchAll();
        } catch (err) {
            console.error('Alert action failed:', err.message);
        }
    };

    const displayed = (tab === 'active' ? activeAlerts : tab === 'all' ? allAlerts : history)
        .filter((a) => filterSev === 'all' || a.severity === filterSev);

    const counts = {
        emergency: activeAlerts.filter((a) => a.severity === 'emergency').length,
        critical:  activeAlerts.filter((a) => a.severity === 'critical').length,
        warning:   activeAlerts.filter((a) => a.severity === 'warning').length,
        info:      activeAlerts.filter((a) => a.severity === 'info').length,
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f43f5e', marginBottom: '8px' }}>
                    <ShieldAlert size={16} />
                    <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.2em' }}>ALERT MANAGEMENT</span>
                </div>
                <h1 style={{ margin: 0, fontSize: '34px', fontWeight: 900, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Incident Center
                </h1>
            </motion.div>

            {/* Summary Badges */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
                {Object.entries(counts).map(([sev, count]) => {
                    const cfg = SEVERITY_CONFIG[sev];
                    return (
                        <div key={sev} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: cfg.bg, borderRadius: '30px', border: `1px solid ${cfg.color}30` }}>
                            <cfg.icon size={14} color={cfg.color} />
                            <span style={{ fontSize: '12px', fontWeight: 700, color: cfg.color }}>{count} {cfg.label}</span>
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
                {/* Tabs */}
                <div style={{ display: 'flex', gap: '8px' }}>
                    {[['active','Active'], ['all','All Alerts'], ['history','History']].map(([k, l]) => (
                        <button key={k} onClick={() => setTab(k)}
                            style={{ padding: '8px 18px', borderRadius: '30px', border: `1px solid ${tab === k ? '#3b82f6' : 'var(--glass-border)'}`,
                                background: tab === k ? 'rgba(59,130,246,0.1)' : 'transparent',
                                color: tab === k ? '#3b82f6' : 'var(--text-muted)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                            {l}
                        </button>
                    ))}
                </div>

                {/* Severity Filter */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Filter size={14} color="var(--text-muted)" />
                    <select value={filterSev} onChange={(e) => setFilterSev(e.target.value)}
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '6px 12px', color: 'white', fontSize: '12px', cursor: 'pointer' }}>
                        <option value="all">All Severities</option>
                        {Object.entries(SEVERITY_CONFIG).map(([k, v]) => (
                            <option key={k} value={k}>{v.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Alert List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading alerts…</div>
                ) : displayed.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
                        <CheckCircle size={40} color="#10b981" style={{ marginBottom: '16px' }} />
                        <p style={{ color: '#10b981', fontWeight: 700, fontSize: '16px', margin: '0 0 8px' }}>All Clear</p>
                        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '13px' }}>No alerts matching current filter.</p>
                    </div>
                ) : (
                    <AnimatePresence>
                        {displayed.map((alert) => (
                            <AlertCard key={alert.id} alert={alert} canManage={canManage} onAction={handleAction} />
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};

export default Alerts;
