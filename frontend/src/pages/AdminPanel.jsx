import React, { useState, useEffect, memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Building2, Users, Cpu, Shield, Search, CheckCircle, XCircle, Edit2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { key: 'users',   label: 'Users',    icon: Users  },
  { key: 'sensors', label: 'Sensors',  icon: Cpu    },
  { key: 'roles',   label: 'RBAC',     icon: Shield },
];

const ROLE_COLORS = {
  admin: '#ef4444',
  operator: '#3b82f6',
  emergency_officer: '#f59e0b',
  citizen: '#10b981',
};

const UsersTable = memo(() => {
  const [users, setUsers]   = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/auth/users').then(r => setUsers(r.data?.users || [])).catch(() => {
      setUsers([
        { id: 1, username: 'admin',     email: 'admin@smartcity.com',     role: 'admin',             is_active: true, last_login: '2026-06-25T18:20:00Z' },
        { id: 2, username: 'operator',  email: 'operator@smartcity.com',  role: 'operator',          is_active: true, last_login: '2026-06-24T09:00:00Z' },
        { id: 3, username: 'emergency', email: 'emergency@smartcity.com', role: 'emergency_officer', is_active: true, last_login: '2026-06-25T14:30:00Z' },
      ]);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…"
            style={{ width: '100%', padding: '9px 12px 9px 34px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f1f5f9', fontSize: '13px', outline: 'none', fontFamily: 'inherit' }}
          />
        </div>
        <button style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Users size={14} /> Add User
        </button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Last Login</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: '#475569' }}>Loading…</td></tr>
              : filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                        {u.username[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.username}</span>
                    </div>
                  </td>
                  <td style={{ color: '#64748b' }}>{u.email}</td>
                  <td>
                    <span style={{ padding: '3px 10px', borderRadius: '9999px', fontSize: '10px', fontWeight: 700, background: `${ROLE_COLORS[u.role]}18`, color: ROLE_COLORS[u.role], textTransform: 'uppercase' }}>
                      {u.role?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {u.is_active ? <CheckCircle size={14} color="#10b981" /> : <XCircle size={14} color="#ef4444" />}
                      <span style={{ fontSize: '12px', color: u.is_active ? '#10b981' : '#ef4444' }}>{u.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '12px', color: '#64748b' }}>
                    {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button style={{ padding: '5px 8px', background: 'rgba(37,99,235,0.1)', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                        <Edit2 size={11} /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
});

const SensorsTable = memo(() => {
  const SENSORS = [
    { id: 1, module: 'Traffic',    location: 'Main Street Intersection', status: 'Active',  last: '2 sec ago'  },
    { id: 2, module: 'Energy',     location: 'Power Substation A',       status: 'Active',  last: '2 sec ago'  },
    { id: 3, module: 'Water',      location: 'Main Reservoir',           status: 'Active',  last: '3 sec ago'  },
    { id: 4, module: 'Waste',      location: 'Sector 7 Smart Bin',       status: 'Active',  last: '5 sec ago'  },
    { id: 5, module: 'Healthcare', location: 'City General Hospital',    status: 'Active',  last: '2 sec ago'  },
    { id: 6, module: 'Emergency',  location: 'Central Fire Station',     status: 'Active',  last: '10 sec ago' },
  ];
  const S_COLORS = { Active: '#10b981', Inactive: '#ef4444', Maintenance: '#f59e0b' };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="data-table">
        <thead>
          <tr><th>ID</th><th>Module</th><th>Location</th><th>Status</th><th>Last Reading</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {SENSORS.map(s => (
            <tr key={s.id}>
              <td className="mono" style={{ color: '#2563eb' }}>SENS-{String(s.id).padStart(3, '0')}</td>
              <td style={{ fontWeight: 600 }}>{s.module}</td>
              <td style={{ color: '#64748b', fontSize: '12px' }}>{s.location}</td>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: S_COLORS[s.status], animation: s.status === 'Active' ? 'statusPulse 2s infinite' : 'none' }} />
                  <span style={{ fontSize: '12px', color: S_COLORS[s.status] }}>{s.status}</span>
                </div>
              </td>
              <td style={{ fontSize: '12px', color: '#64748b' }}>{s.last}</td>
              <td>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button style={{ padding: '5px 8px', background: 'rgba(37,99,235,0.1)', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>Details</button>
                  <button style={{ padding: '5px 8px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>Reset</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

const RBACPanel = memo(() => {
  const ROLES = [
    { role: 'admin',             color: '#ef4444', perms: ['All Modules', 'User Management', 'Sensor Config', 'Audit Logs', 'System Settings', 'Alert Management'] },
    { role: 'emergency_officer', color: '#f59e0b', perms: ['Emergency Module', 'Alert Center', 'Disaster Management', 'Broadcast', 'View All Dashboards'] },
    { role: 'operator',          color: '#3b82f6', perms: ['View Dashboards', 'Analytics', 'Alert Acknowledge', 'Report Generation'] },
    { role: 'citizen',           color: '#10b981', perms: ['View Public Dashboard', 'Report Incidents', 'Track Complaints'] },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}>
      {ROLES.map(({ role, color, perms }) => (
        <div key={role} style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: `1px solid ${color}30` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div style={{ padding: '8px', background: `${color}18`, borderRadius: '8px', color }}><Shield size={16} /></div>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', textTransform: 'capitalize' }}>{role.replace('_', ' ')}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {perms.map(p => (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={13} color={color} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>{p}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
});

const AdminPanel = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('users');

  if (user?.role !== 'admin') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <Shield size={48} color="#ef4444" style={{ opacity: 0.5 }} />
        <h2 style={{ color: '#f1f5f9', margin: 0 }}>Access Denied</h2>
        <p style={{ color: '#64748b' }}>Admin panel requires administrator privileges.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1400px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <p className="label-xs" style={{ color: '#ef4444', marginBottom: '4px' }}>SYSTEM ADMINISTRATION</p>
        <h1 className="page-title">Admin Panel</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Manage users, sensors, permissions, and system settings</p>
      </motion.div>

      {/* System Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
        {[
          { label: 'Total Users',    value: '3',   color: '#3b82f6', icon: Users   },
          { label: 'Active Sensors', value: '6/6', color: '#10b981', icon: Cpu     },
          { label: 'System Uptime',  value: '99.7%',color:'#f59e0b', icon: Building2},
          { label: 'Access Roles',   value: '4',   color: '#8b5cf6', icon: Shield  },
        ].map(({ label, value, color, icon: Icon }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="kpi-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: color }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ padding: '10px', background: `${color}18`, borderRadius: '12px', color }}><Icon size={18} /></div>
            </div>
            <p className="label-xs" style={{ margin: '14px 0 4px' }}>{label}</p>
            <p style={{ fontSize: '26px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 16px', borderRadius: '8px', border: 'none', background: tab === t.key ? '#1e293b' : 'transparent', color: tab === t.key ? '#f1f5f9' : '#64748b', fontSize: '13px', fontWeight: tab === t.key ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s' }}>
              <t.icon size={14} />{t.label}
            </button>
          ))}
        </div>

        {tab === 'users'   && <UsersTable />}
        {tab === 'sensors' && <SensorsTable />}
        {tab === 'roles'   && <RBACPanel />}
      </motion.div>
    </div>
  );
};

export default memo(AdminPanel);
