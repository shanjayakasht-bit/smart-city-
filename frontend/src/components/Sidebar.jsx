import React, { memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Map, BarChart2, Brain, FileText,
  Car, Zap, Droplets, Trash2, HeartPulse, ParkingSquare, Wind,
  Bell, Shield, Flame,
  Users, Settings, LogOut, ChevronLeft,
  Activity, Building2, Cpu
} from 'lucide-react';
import { useAuth }   from '../context/AuthContext';
import { useAlerts } from '../context/AlertContext';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/',    icon: LayoutDashboard },
      { name: 'Live Map',  path: '/map', icon: Map             },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { name: 'Analytics',   path: '/analytics', icon: BarChart2 },
      { name: 'AI Insights', path: '/ai',         icon: Brain     },
    ],
  },
  {
    label: 'City Modules',
    items: [
      { name: 'Traffic',     path: '/traffic',     icon: Car          },
      { name: 'Energy',      path: '/energy',      icon: Zap          },
      { name: 'Water',       path: '/water',        icon: Droplets    },
      { name: 'Waste',       path: '/waste',        icon: Trash2      },
      { name: 'Healthcare',  path: '/healthcare',   icon: HeartPulse  },
      { name: 'Parking',     path: '/parking',      icon: ParkingSquare },
      { name: 'Environment', path: '/environment',  icon: Wind        },
    ],
  },
  {
    label: 'Operations',
    items: [
      { name: 'Alerts',   path: '/alerts',   icon: Bell   },
      { name: 'Disaster', path: '/disaster', icon: Flame  },
      { name: 'Emergency',path: '/emergency',icon: Shield },
    ],
  },
  {
    label: 'Community',
    items: [
      { name: 'Citizens', path: '/citizen', icon: Users },
    ],
  },
];

const NavItem = memo(({ item, collapsed, badge }) => {
  const location = useLocation();
  const isActive = location.pathname === item.path ||
    (item.path !== '/' && location.pathname.startsWith(item.path));

  return (
    <Link to={item.path} title={collapsed ? item.name : undefined}>
      <motion.div
        whileHover={{ x: collapsed ? 0 : 3 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: collapsed ? '10px' : '10px 12px',
          borderRadius: '10px',
          cursor: 'pointer',
          position: 'relative',
          justifyContent: collapsed ? 'center' : 'flex-start',
          background: isActive ? 'rgba(37,99,235,0.15)' : 'transparent',
          border: `1px solid ${isActive ? 'rgba(37,99,235,0.3)' : 'transparent'}`,
          transition: 'all 0.2s',
          marginBottom: '2px',
        }}
      >
        {isActive && (
          <motion.div
            layoutId="activeIndicator"
            style={{
              position: 'absolute',
              left: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              width: '3px',
              height: '60%',
              background: '#2563EB',
              borderRadius: '0 4px 4px 0',
            }}
          />
        )}

        <div style={{ color: isActive ? '#60a5fa' : '#64748b', flexShrink: 0, transition: 'color 0.2s' }}>
          <item.icon size={18} />
        </div>

        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                fontSize: '13px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#f1f5f9' : '#94a3b8',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                transition: 'color 0.2s',
              }}
            >
              {item.name}
            </motion.span>
          )}
        </AnimatePresence>

        {badge > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{
              marginLeft: 'auto',
              background: '#ef4444',
              color: 'white',
              borderRadius: '9999px',
              padding: '1px 6px',
              fontSize: '10px',
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {badge > 9 ? '9+' : badge}
          </motion.span>
        )}
      </motion.div>
    </Link>
  );
});

const Sidebar = ({ collapsed, onToggle }) => {
  const navigate            = useNavigate();
  const { user, logout }    = useAuth();
  const { totalActive }     = useAlerts();

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/login');
  }, [logout, navigate]);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        background: 'var(--sidebar-bg, #0b1120)',
        borderRight: '1px solid var(--border-2)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40,
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div style={{
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        padding: collapsed ? '0 16px' : '0 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        gap: '12px',
        justifyContent: collapsed ? 'center' : 'flex-start',
        flexShrink: 0,
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg,#1d4ed8,#06b6d4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 4px 12px rgba(37,99,235,0.4)',
        }}>
          <Cpu size={18} color="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f1f5f9', lineHeight: 1.2 }}>
                SmartCity
              </div>
              <div style={{ fontSize: '10px', color: '#475569', fontWeight: 600, letterSpacing: '0.1em' }}>
                OS v2.0 · ENTERPRISE
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: collapsed ? '12px 8px' : '12px', scrollbarWidth: 'none' }}>
        {NAV_GROUPS.map((group) => (
          <div key={group.label} style={{ marginBottom: '24px' }}>
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#334155',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    padding: '0 12px 8px',
                  }}
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>

            {group.items.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                collapsed={collapsed}
                badge={item.path === '/alerts' ? totalActive : 0}
              />
            ))}
          </div>
        ))}

        {/* Settings: visible to all users */}
        <div style={{ marginBottom: '24px' }}>
          <AnimatePresence>
            {!collapsed && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: '10px', fontWeight: 700, color: '#334155', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0 12px 8px' }}
              >
                System
              </motion.p>
            )}
          </AnimatePresence>
          {user?.role === 'admin' && (
            <NavItem item={{ name: 'Admin Panel', path: '/admin', icon: Building2 }} collapsed={collapsed} />
          )}
          <NavItem item={{ name: 'Settings', path: '/settings', icon: Settings }} collapsed={collapsed} />
        </div>
      </div>

      {/* Bottom: User + Toggle */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: collapsed ? '12px 8px' : '12px',
        flexShrink: 0,
      }}>
        {/* User info */}
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                marginBottom: '8px',
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: 700,
                color: 'white',
                flexShrink: 0,
              }}>
                {(user?.username || 'U')[0].toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.username}
                </div>
                <div style={{ fontSize: '10px', color: '#2563eb', fontWeight: 700, textTransform: 'uppercase' }}>
                  {user?.role?.replace('_', ' ')}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Logout */}
        <motion.button
          whileHover={{ x: collapsed ? 0 : 3 }}
          onClick={handleLogout}
          title={collapsed ? 'Sign Out' : undefined}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 12px',
            borderRadius: '10px',
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            cursor: 'pointer',
            justifyContent: collapsed ? 'center' : 'flex-start',
            transition: 'color 0.2s, background 0.2s',
            marginBottom: '8px',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut size={18} />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: '13px', fontWeight: 500 }}
              >
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Collapse toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggle}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '8px',
            borderRadius: '10px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.06)',
            color: '#475569',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#94a3b8'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#475569'; }}
        >
          <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronLeft size={16} />
          </motion.div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: '12px', fontWeight: 500 }}
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.aside>
  );
};

export default memo(Sidebar);
