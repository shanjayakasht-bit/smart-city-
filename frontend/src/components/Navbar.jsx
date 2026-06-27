import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Activity, Bell, Settings, PieChart, ShieldCheck, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth }   from '../context/AuthContext';
import { useAlerts } from '../context/AlertContext';

const NAV_ITEMS = [
    { name: 'Dashboard', path: '/',          icon: Activity  },
    { name: 'Analytics', path: '/analytics', icon: PieChart  },
    { name: 'Incidents', path: '/alerts',    icon: Bell      },
];

const Navbar = () => {
    const navigate         = useNavigate();
    const location         = useLocation();
    const { user, logout } = useAuth();
    const { totalActive, hasCritical } = useAlerts();

    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav style={{
            height: '72px', borderBottom: '1px solid var(--glass-border)',
            background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(16px)',
            position: 'sticky', top: 0, zIndex: 50,
            display: 'flex', alignItems: 'center',
            padding: '0 40px', justifyContent: 'space-between',
        }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'linear-gradient(135deg,#3b82f6,#06b6d4)', width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(59,130,246,0.4)' }}>
                    <Activity color="white" size={24} />
                </div>
                <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>
                    SmartCity OS <span style={{ color: 'var(--text-secondary)', fontWeight: 400, marginLeft: '8px' }}>v2.0</span>
                </h1>
            </div>

            {/* Nav Links */}
            <div style={{ display: 'flex', gap: '8px' }}>
                {NAV_ITEMS.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link key={item.name} to={item.path}
                            style={{ position: 'relative', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: isActive ? 600 : 400,
                                color:      isActive ? '#3b82f6' : 'var(--text-secondary)',
                                background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                                transition: 'all 0.2s',
                            }}>
                            <item.icon size={16} />
                            {item.name}
                            {/* Alert badge on Incidents */}
                            {item.path === '/alerts' && totalActive > 0 && (
                                <span style={{ position: 'absolute', top: '4px', right: '4px', background: hasCritical ? '#f43f5e' : '#f59e0b', color: 'white', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 800 }}>
                                    {totalActive > 9 ? '9+' : totalActive}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </div>

            {/* Right Side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* System status */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '40px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: hasCritical ? '#f43f5e' : '#10b981' }} />
                    <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em', color: hasCritical ? '#f43f5e' : '#10b981' }}>
                        {hasCritical ? 'ALERT' : 'NOMINAL'}
                    </span>
                </div>

                {/* User dropdown */}
                <div style={{ position: 'relative' }}>
                    <button onClick={() => setDropdownOpen(!dropdownOpen)}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '40px', padding: '6px 14px', cursor: 'pointer', color: 'white', fontSize: '13px' }}>
                        <User size={14} />
                        <span>{user?.username || 'User'}</span>
                        <span style={{ fontSize: '10px', padding: '2px 8px', background: 'rgba(59,130,246,0.2)', borderRadius: '20px', color: '#3b82f6', fontWeight: 700 }}>
                            {user?.role?.replace('_', ' ').toUpperCase()}
                        </span>
                        <ChevronDown size={12} style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </button>

                    {dropdownOpen && (
                        <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: '#0f172a', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '8px', minWidth: '160px', zIndex: 100, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
                            <button onClick={handleLogout}
                                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', borderRadius: '8px', fontSize: '13px', fontWeight: 600 }}>
                                <LogOut size={14} />
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
