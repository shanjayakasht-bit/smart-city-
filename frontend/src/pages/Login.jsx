import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, User, Mail, Lock, Eye, EyeOff, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const InputField = ({ label, type, value, onChange, icon: Icon, error, placeholder, toggleable }) => {
    const [show, setShow] = useState(false);
    return (
        <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                {label}
            </label>
            <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                    <Icon size={16} />
                </div>
                <input
                    type={toggleable && !show ? 'password' : (toggleable ? 'text' : type)}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    style={{
                        width: '100%', padding: '12px 44px', boxSizing: 'border-box',
                        background: 'rgba(255,255,255,0.04)', border: `1px solid ${error ? '#f43f5e' : 'var(--glass-border)'}`,
                        borderRadius: '12px', color: 'white', fontSize: '14px', outline: 'none',
                        transition: 'border-color 0.2s',
                    }}
                    onFocus={(e) => { if (!error) e.target.style.borderColor = '#3b82f6'; }}
                    onBlur={(e)  => { if (!error) e.target.style.borderColor = 'var(--glass-border)'; }}
                />
                {toggleable && (
                    <button type="button" onClick={() => setShow(!show)}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                )}
            </div>
            {error && <p style={{ margin: '6px 0 0', fontSize: '11px', color: '#f43f5e' }}>{error}</p>}
        </div>
    );
};

const Login = () => {
    const navigate = useNavigate();
    const { login, register, loading } = useAuth();

    const [tab,      setTab]      = useState('login');
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [errors,   setErrors]   = useState({});
    const [apiError, setApiError] = useState('');

    const set = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });

    const validate = () => {
        const errs = {};
        if (tab === 'register' && !formData.username.trim()) errs.username = 'Username required';
        if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Valid email required';
        if (formData.password.length < 8) errs.password = 'Minimum 8 characters';
        if (tab === 'register' && !/[A-Z]/.test(formData.password)) errs.password = 'Must include uppercase letter';
        if (tab === 'register' && !/[0-9]/.test(formData.password))  errs.password = (errs.password ? errs.password + ' & ' : '') + 'Must include a number';
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setErrors({});

        try {
            if (tab === 'login') {
                await login(formData.email, formData.password);
                navigate('/');
            } else {
                await register(formData.username, formData.email, formData.password);
                setTab('login');
                setApiError('');
                setFormData({ username: '', email: '', password: '' });
            }
        } catch (err) {
            setApiError(err.message);
        }
    };

    return (
        <div style={{
            minHeight: '100vh', background: 'var(--bg-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', position: 'relative', overflow: 'hidden',
        }}>
            {/* Background glow */}
            <div style={{ position: 'absolute', top: '20%', left: '30%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-panel"
                style={{ width: '100%', maxWidth: '440px', padding: '48px 40px' }}
            >
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(59,130,246,0.1)', borderRadius: '20px', border: '1px solid rgba(59,130,246,0.2)', marginBottom: '20px' }}>
                        <Activity size={32} color="#3b82f6" />
                    </div>
                    <h1 style={{ margin: '0 0 6px', fontSize: '26px', fontWeight: 900, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        SmartCity OS
                    </h1>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>Urban Infrastructure Management</p>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '4px', marginBottom: '32px', border: '1px solid var(--glass-border)' }}>
                    {['login', 'register'].map((t) => (
                        <button key={t} onClick={() => { setTab(t); setApiError(''); setErrors({}); }}
                            style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 700, transition: 'all 0.2s',
                                background: tab === t ? 'rgba(59,130,246,0.15)' : 'transparent',
                                color:      tab === t ? '#3b82f6' : 'var(--text-muted)',
                                boxShadow:  tab === t ? '0 0 20px rgba(59,130,246,0.1)' : 'none',
                            }}>
                            {t === 'login' ? 'Sign In' : 'Register'}
                        </button>
                    ))}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <AnimatePresence mode="wait">
                        {tab === 'register' && (
                            <motion.div key="username" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                <InputField label="Username" type="text" value={formData.username} onChange={set('username')} icon={User} error={errors.username} placeholder="john_doe" />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <InputField label="Email" type="email" value={formData.email} onChange={set('email')} icon={Mail} error={errors.email} placeholder="you@smartcity.com" />
                    <InputField label="Password" type="password" value={formData.password} onChange={set('password')} icon={Lock} error={errors.password} placeholder="Min. 8 characters" toggleable />

                    {apiError && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: '#f43f5e' }}>
                            {apiError}
                        </motion.div>
                    )}

                    <button type="submit" disabled={loading}
                        style={{ width: '100%', padding: '14px', borderRadius: '12px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 700, letterSpacing: '0.05em',
                            background: loading ? 'rgba(59,130,246,0.4)' : 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                            color: 'white', boxShadow: loading ? 'none' : '0 4px 20px rgba(59,130,246,0.3)', transition: 'all 0.2s',
                        }}>
                        {loading ? 'Processing…' : tab === 'login' ? 'Sign In' : 'Create Account'}
                    </button>
                </form>

                {tab === 'login' && (
                    <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: 'var(--text-muted)' }}>
                        Default: <strong style={{ color: '#94a3b8' }}>admin@smartcity.com</strong> / <strong style={{ color: '#94a3b8' }}>Admin@123</strong>
                    </p>
                )}
            </motion.div>
        </div>
    );
};

export default Login;
