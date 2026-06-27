import React, { useState, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import {
  Bell, Search, Menu, X, ChevronRight,
  Wifi, WifiOff, Sun, Moon, Palette
} from 'lucide-react';
import { useAlerts } from '../context/AlertContext';
import { useTheme, THEMES, ACCENTS } from '../context/ThemeContext';
import { getSocket } from '../services/socket';

const ROUTE_LABELS = {
  '/':            ['Overview',     'Dashboard'],
  '/map':         ['Overview',     'Live City Map'],
  '/analytics':   ['Intelligence', 'Analytics'],
  '/ai':          ['Intelligence', 'AI Insights'],
  '/traffic':     ['City Modules', 'Traffic'],
  '/energy':      ['City Modules', 'Energy Grid'],
  '/water':       ['City Modules', 'Water Supply'],
  '/waste':       ['City Modules', 'Waste Management'],
  '/healthcare':  ['City Modules', 'Healthcare'],
  '/parking':     ['City Modules', 'Smart Parking'],
  '/environment': ['City Modules', 'Environment'],
  '/alerts':      ['Operations',   'Alert Center'],
  '/disaster':    ['Operations',   'Disaster Management'],
  '/emergency':   ['Operations',   'Emergency Response'],
  '/citizen':     ['Community',    'Citizen Portal'],
  '/admin':       ['System',       'Admin Panel'],
  '/settings':    ['System',       'Settings'],
};

const TopBar = ({ onMenuToggle }) => {
  const location              = useLocation();
  const { activeAlerts, totalActive, hasCritical } = useAlerts();
  const { theme, setTheme, accent, setAccent }      = useTheme();

  const [time,       setTime]      = useState(new Date());
  const [socketOk,   setSocketOk]  = useState(false);
  const [notifOpen,  setNotifOpen] = useState(false);
  const [themeOpen,  setThemeOpen] = useState(false);
  const [search,     setSearch]    = useState('');

  const [group, title] = ROUTE_LABELS[location.pathname] || ['', 'SmartCity OS'];

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const check  = () => setSocketOk(socket.connected);
    socket.on('connect',    check);
    socket.on('disconnect', check);
    check();
    return () => { socket.off('connect', check); socket.off('disconnect', check); };
  }, []);

  const isDark  = theme !== 'light';
  const recentAlerts = activeAlerts.slice(0, 5);

  return (
    /* NO motion.header with marginLeft — already inside .main-area which offsets */
    <header className="topbar-inner">
      {/* Mobile menu */}
      <button onClick={onMenuToggle} style={{ background: 'none', border: 'none', color: 'var(--text-500)', cursor: 'pointer', padding: '4px', display: 'none' }} className="hide-1024">
        <Menu size={20} />
      </button>

      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '0 0 auto' }}>
        {group && (
          <>
            <span style={{ fontSize: '12px', color: 'var(--text-500)', fontWeight: 500 }}>{group}</span>
            <ChevronRight size={12} color="var(--text-600, #334155)" />
          </>
        )}
        <span style={{ fontSize: '14px', color: 'var(--text-100)', fontWeight: 600 }}>{title}</span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Search */}
      <div style={{ position: 'relative', width: '200px' }} className="hide-1024">
        <Search size={13} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-500)' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search…"
          style={{
            width: '100%', padding: '7px 12px 7px 32px',
            background: 'var(--glass-3)', border: '1px solid var(--border-2)',
            borderRadius: '8px', color: 'var(--text-100)', fontSize: '13px',
            outline: 'none', fontFamily: 'inherit',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--accent)'; }}
          onBlur={e  => { e.target.style.borderColor = 'var(--border-2)'; }}
        />
      </div>

      {/* Clock */}
      <div className="hide-768" style={{ fontSize: '12px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-500)', flexShrink: 0 }}>
        {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>

      {/* Socket status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 10px', background: 'var(--glass-2)', border: '1px solid var(--border-2)', borderRadius: '8px', flexShrink: 0 }}>
        {socketOk ? <Wifi size={12} color="#10b981" /> : <WifiOff size={12} color="#ef4444" />}
        <span style={{ fontSize: '10px', fontWeight: 700, color: socketOk ? '#10b981' : '#ef4444' }}>
          {socketOk ? 'LIVE' : 'OFF'}
        </span>
      </div>

      {/* Theme toggle */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { setThemeOpen(!themeOpen); setNotifOpen(false); }}
          style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'var(--glass-2)', border: '1px solid var(--border-2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--text-400)', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.color = 'var(--text-400)'; }}
        >
          {isDark ? <Moon size={15} /> : <Sun size={15} />}
        </motion.button>

        <AnimatePresence>
          {themeOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: '260px', background: 'var(--bg-800)', border: '1px solid var(--border-3)', borderRadius: '16px', boxShadow: 'var(--shadow-lg)', overflow: 'hidden', zIndex: 100 }}
            >
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-100)' }}>Appearance</span>
                <button onClick={() => setThemeOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-500)', cursor: 'pointer' }}><X size={14} /></button>
              </div>

              <div style={{ padding: '14px 16px' }}>
                <p className="label-xs" style={{ marginBottom: '10px' }}>Theme</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                  {THEMES.map(t => (
                    <button key={t.key} onClick={() => { setTheme(t.key); }}
                      style={{ padding: '10px', borderRadius: '10px', cursor: 'pointer', border: `2px solid ${theme === t.key ? 'var(--accent)' : 'var(--border-2)'}`, background: theme === t.key ? 'rgba(37,99,235,0.08)' : 'var(--glass-2)', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}>
                      <div style={{ width: '20px', height: '14px', borderRadius: '4px', background: t.bg, border: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }} />
                      <span style={{ fontSize: '12px', fontWeight: theme === t.key ? 700 : 500, color: theme === t.key ? 'var(--accent-light)' : 'var(--text-400)' }}>{t.label}</span>
                    </button>
                  ))}
                </div>

                <p className="label-xs" style={{ marginBottom: '10px' }}>Accent Color</p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {ACCENTS.map(a => (
                    <button key={a.key} onClick={() => setAccent(a.key)} title={a.label}
                      style={{ width: '30px', height: '30px', borderRadius: '50%', background: a.color, cursor: 'pointer', border: `3px solid ${accent === a.key ? 'white' : 'transparent'}`, boxShadow: accent === a.key ? `0 0 0 2px ${a.color}` : 'none', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {accent === a.key && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'white' }} />}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Notifications */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { setNotifOpen(!notifOpen); setThemeOpen(false); }}
          style={{
            position: 'relative', width: '36px', height: '36px', borderRadius: '10px',
            background: hasCritical ? 'rgba(239,68,68,0.1)' : 'var(--glass-2)',
            border: `1px solid ${hasCritical ? 'rgba(239,68,68,0.3)' : 'var(--border-2)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: hasCritical ? '#ef4444' : 'var(--text-400)', transition: 'all 0.2s',
          }}
        >
          <Bell size={15} />
          {totalActive > 0 && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
              style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#ef4444', color: 'white', borderRadius: '9999px', width: '17px', height: '17px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 800, border: '2px solid var(--bg-900)' }}>
              {totalActive > 9 ? '9+' : totalActive}
            </motion.span>
          )}
        </motion.button>

        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: '310px', background: 'var(--bg-800)', border: '1px solid var(--border-3)', borderRadius: '16px', boxShadow: 'var(--shadow-lg)', overflow: 'hidden', zIndex: 100 }}
            >
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-100)' }}>Alerts {totalActive > 0 && <span style={{ color: '#ef4444' }}>({totalActive})</span>}</span>
                <button onClick={() => setNotifOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-500)', cursor: 'pointer' }}><X size={14} /></button>
              </div>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {recentAlerts.length === 0
                  ? (<div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-500)' }}><Bell size={22} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.4 }} /><p style={{ fontSize: '12px' }}>No active alerts</p></div>)
                  : recentAlerts.map((alert) => {
                    const C = { info: '#38bdf8', warning: '#f59e0b', critical: '#ef4444', emergency: '#dc2626' };
                    const c = C[alert.severity] || C.info;
                    return (
                      <div key={alert.id} style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-1)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: c, marginTop: '5px', flexShrink: 0, animation: 'statusPulse 2s infinite' }} />
                        <div>
                          <p style={{ margin: '0 0 2px', fontSize: '12px', fontWeight: 600, color: 'var(--text-100)' }}>{alert.alert_type}</p>
                          <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-500)', lineHeight: 1.4 }}>{alert.message}</p>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default memo(TopBar);
