import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X, Bell } from 'lucide-react';
import { useAlerts } from '../context/AlertContext';

const EmergencyAlert = () => {
    const { activeAlerts } = useAlerts();
    const [dismissed, setDismissed] = useState(new Set());

    // Pick the most severe undismissed alert
    const critical = activeAlerts.find(
        (a) => (a.severity === 'emergency' || a.severity === 'critical') && !dismissed.has(a.id)
    );

    useEffect(() => {
        if (critical) {
            // Auto-clear dismissed set when a NEW alert arrives
            setDismissed((prev) => {
                const next = new Set(prev);
                if (!next.has(critical.id)) return prev; // new alert, keep current dismissed set
                return next;
            });
        }
    }, [critical]);

    const dismiss = () => {
        if (critical) setDismissed((prev) => new Set([...prev, critical.id]));
    };

    return (
        <AnimatePresence>
            {critical && (
                <motion.div
                    key={critical.id}
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0,    opacity: 1 }}
                    exit={  { y: -100,  opacity: 0 }}
                    style={{
                        position: 'fixed', top: '20px', left: '50%',
                        transform: 'translateX(-50%)', zIndex: 2000,
                        width: '90%', maxWidth: '800px',
                        background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                        color: 'white', padding: '16px 24px', borderRadius: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        boxShadow: '0 10px 25px -5px rgba(239,68,68,0.4)',
                        border: '1px solid rgba(255,255,255,0.2)',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px' }}
                        >
                            <ShieldAlert size={24} />
                        </motion.div>
                        <div>
                            <h4 style={{ margin: '0 0 2px', fontSize: '16px', fontWeight: 700 }}>
                                {critical.alert_type?.toUpperCase() || 'CRITICAL INCIDENT'}
                            </h4>
                            <p style={{ margin: 0, fontSize: '13px', opacity: 0.9 }}>{critical.message}</p>
                        </div>
                    </div>
                    <button onClick={dismiss}
                        style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '10px', borderRadius: '12px', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default EmergencyAlert;
