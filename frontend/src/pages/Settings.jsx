import React, { useState, memo } from 'react';
import { motion } from 'framer-motion';
import {
  Palette, Monitor, Bell, User, Info,
  Check, Sun, Moon, Zap, RefreshCw, Download,
  Volume2, VolumeX, Shield, LogOut
} from 'lucide-react';
import { useTheme, THEMES, ACCENTS } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/* ── Reusable primitives ── */
const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    style={{
      width: '44px', height: '24px', borderRadius: '12px',
      background: value ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
      border: 'none', cursor: 'pointer', position: 'relative',
      transition: 'background 0.2s', flexShrink: 0,
    }}
  >
    <div style={{
      position: 'absolute', top: '3px',
      left: value ? '23px' : '3px',
      width: '18px', height: '18px', borderRadius: '50%',
      background: 'white', transition: 'left 0.2s',
      boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
    }} />
  </button>
);

const Section = memo(({ title, icon: Icon, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="card"
    style={{ padding: '24px', marginBottom: '16px' }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ padding: '8px', background: 'rgba(37,99,235,0.1)', borderRadius: '10px', color: 'var(--accent)' }}>
        <Icon size={16} />
      </div>
      <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-100)', margin: 0 }}>{title}</h3>
    </div>
    {children}
  </motion.div>
));

const SettingRow = ({ label, desc, children }) => (
  <div style={{ marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: desc ? '2px' : '0' }}>
      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-200)' }}>{label}</span>
      {React.isValidElement(children) && children.type !== 'div' && children}
    </div>
    {desc && <p style={{ fontSize: '12px', color: 'var(--text-500)', margin: '2px 0 0' }}>{desc}</p>}
    {Array.isArray(children) || (React.isValidElement(children) && children.type === 'div')
      ? children : null}
  </div>
);

const ThemeCard = ({ t, active, onSelect }) => (
  <button
    onClick={() => onSelect(t.key)}
    style={{
      padding: '12px 16px', borderRadius: '12px', cursor: 'pointer',
      border: `2px solid ${active ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`,
      background: active ? 'rgba(37,99,235,0.08)' : 'rgba(255,255,255,0.02)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
      minWidth: '80px', transition: 'all 0.2s',
    }}
  >
    <div style={{ width: '40px', height: '26px', borderRadius: '6px', background: t.bg, border: '2px solid rgba(255,255,255,0.1)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', bottom: '2px', left: '2px', right: '2px', height: '8px', borderRadius: '3px', background: t.card }} />
    </div>
    <span style={{ fontSize: '11px', fontWeight: active ? 700 : 500, color: active ? 'var(--accent-light)' : 'var(--text-400)' }}>
      {t.label}
    </span>
    {active && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)' }} />}
  </button>
);

const Settings = () => {
  const { theme, setTheme, accent, setAccent } = useTheme();
  const { user, logout }                        = useAuth();
  const navigate                                = useNavigate();

  const [animations,      setAnimations]      = useState(() => localStorage.getItem('sc_animations') !== 'false');
  const [compactMode,     setCompactMode]     = useState(() => localStorage.getItem('sc_compact') === 'true');
  const [notifSound,      setNotifSound]      = useState(() => localStorage.getItem('sc_sound') !== 'false');
  const [notifDesktop,    setNotifDesktop]    = useState(false);
  const [saved,           setSaved]           = useState(false);

  const handleSave = () => {
    localStorage.setItem('sc_animations', animations);
    localStorage.setItem('sc_compact',    compactMode);
    localStorage.setItem('sc_sound',      notifSound);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const ROLE_COLORS = { admin: '#ef4444', operator: '#3b82f6', emergency_officer: '#f59e0b', citizen: '#10b981' };

  return (
    <div style={{ maxWidth: '840px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: 'var(--accent)', marginBottom: '4px' }}>PREFERENCES</p>
        <h1 className="page-title">Settings</h1>
        <p style={{ color: 'var(--text-500)', fontSize: '13px', marginTop: '4px' }}>Customize your SmartCity OS experience</p>
      </motion.div>

      {/* Appearance */}
      <Section title="Appearance" icon={Palette} delay={0.08}>
        {/* Theme */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-200)', marginBottom: '4px' }}>Color Theme</p>
          <p style={{ fontSize: '12px', color: 'var(--text-500)', marginBottom: '12px' }}>Choose your preferred color scheme for the interface</p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {THEMES.map(t => <ThemeCard key={t.key} t={t} active={theme === t.key} onSelect={setTheme} />)}
          </div>
        </div>

        {/* Accent */}
        <div>
          <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-200)', marginBottom: '4px' }}>Accent Color</p>
          <p style={{ fontSize: '12px', color: 'var(--text-500)', marginBottom: '12px' }}>Used for buttons, active states, and highlights</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            {ACCENTS.map(a => (
              <button
                key={a.key}
                onClick={() => setAccent(a.key)}
                title={a.label}
                style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: a.color, cursor: 'pointer',
                  border: `3px solid ${accent === a.key ? 'white' : 'transparent'}`,
                  boxShadow: accent === a.key ? `0 0 0 2px ${a.color}` : 'none',
                  transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {accent === a.key && <Check size={15} color="white" strokeWidth={3} />}
              </button>
            ))}
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-500)', marginTop: '8px' }}>
            Current: <strong style={{ color: ACCENTS.find(a => a.key === accent)?.color }}>
              {ACCENTS.find(a => a.key === accent)?.label}
            </strong>
          </p>
        </div>
      </Section>

      {/* Display */}
      <Section title="Display" icon={Monitor} delay={0.12}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {[
            { label: 'Animations', desc: 'Page transitions, hover effects, and motion effects', value: animations, set: setAnimations },
            { label: 'Compact Mode', desc: 'Reduce padding and spacing for a denser layout', value: compactMode, set: setCompactMode },
          ].map(({ label, desc, value, set }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-200)', margin: '0 0 2px' }}>{label}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-500)', margin: 0 }}>{desc}</p>
              </div>
              <Toggle value={value} onChange={set} />
            </div>
          ))}
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" icon={Bell} delay={0.16}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {[
            { label: 'Alert Sound', desc: 'Play audio when critical alerts arrive', icon: notifSound ? Volume2 : VolumeX, value: notifSound, set: setNotifSound },
            { label: 'Desktop Notifications', desc: 'Show browser notifications for critical events', icon: Bell, value: notifDesktop, set: setNotifDesktop },
          ].map(({ label, desc, icon: Icon, value, set }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', color: 'var(--text-400)' }}><Icon size={14} /></div>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-200)', margin: '0 0 2px' }}>{label}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-500)', margin: 0 }}>{desc}</p>
                </div>
              </div>
              <Toggle value={value} onChange={set} />
            </div>
          ))}
        </div>
      </Section>

      {/* Account */}
      <Section title="Account" icon={User} delay={0.2}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '16px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {(user?.username || 'U')[0].toUpperCase()}
          </div>
          <div>
            <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-100)', margin: '0 0 3px' }}>{user?.username}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-500)', margin: '0 0 6px' }}>{user?.email}</p>
            <span style={{ padding: '3px 10px', background: `${ROLE_COLORS[user?.role] || '#64748b'}18`, color: ROLE_COLORS[user?.role] || '#64748b', borderRadius: '9999px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>

        <button
          onClick={async () => { await logout(); navigate('/login'); }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', color: '#ef4444', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </Section>

      {/* System */}
      <Section title="System" icon={Info} delay={0.24}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Platform',   value: 'SmartCity OS v2.0 Enterprise' },
            { label: 'Build',      value: 'June 2026 · Production'        },
            { label: 'React',      value: '18.2.0'                        },
            { label: 'Theme',      value: `${theme} / ${accent}`          },
          ].map(({ label, value }) => (
            <div key={label} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="label-xs" style={{ marginBottom: '4px' }}>{label}</p>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-200)', margin: 0 }}>{value}</p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => { localStorage.removeItem('sc_theme'); localStorage.removeItem('sc_accent'); localStorage.removeItem('sc_animations'); localStorage.removeItem('sc_compact'); window.location.reload(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: 'var(--text-400)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >
            <RefreshCw size={13} /> Reset to Defaults
          </button>
        </div>
      </Section>

      {/* Save Button */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }} style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingBottom: '24px' }}>
        <button onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 24px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px var(--accent-glow)' }}>
          {saved ? <Check size={15} /> : null}
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </motion.div>
    </div>
  );
};

export default memo(Settings);
