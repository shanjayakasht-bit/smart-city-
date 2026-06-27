import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSocket } from '../services/socket';
import api from '../services/api';
import { useAuth } from './AuthContext';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
    const { isAuth }              = useAuth();
    const [activeAlerts, setActiveAlerts] = useState([]);
    const [allAlerts,    setAllAlerts]    = useState([]);
    const [loading,      setLoading]      = useState(false);

    const fetchAlerts = useCallback(async () => {
        if (!isAuth) return;
        setLoading(true);
        try {
            const { data } = await api.get('/alerts?status=active&limit=20');
            setActiveAlerts(data.alerts || []);
        } catch {
            /* silently fail — socket will keep it live */
        } finally {
            setLoading(false);
        }
    }, [isAuth]);

    // Load on mount / auth change
    useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

    // Subscribe to real-time events
    useEffect(() => {
        const socket = getSocket();

        const onNew = (alert) => {
            setActiveAlerts((prev) => {
                if (prev.find((a) => a.id === alert.id)) return prev;
                return [alert, ...prev];
            });
        };

        const onUpdated = (alert) => {
            setActiveAlerts((prev) =>
                alert.status !== 'active'
                    ? prev.filter((a) => a.id !== alert.id)
                    : prev.map((a) => (a.id === alert.id ? alert : a))
            );
        };

        socket.on('alert:new',     onNew);
        socket.on('alert:updated', onUpdated);

        return () => {
            socket.off('alert:new',     onNew);
            socket.off('alert:updated', onUpdated);
        };
    }, []);

    const hasCritical = activeAlerts.some(
        (a) => a.severity === 'critical' || a.severity === 'emergency'
    );

    return (
        <AlertContext.Provider value={{
            activeAlerts,
            allAlerts,
            loading,
            hasCritical,
            criticalCount:  activeAlerts.filter((a) => a.severity === 'critical' || a.severity === 'emergency').length,
            totalActive:    activeAlerts.length,
            fetchAlerts,
        }}>
            {children}
        </AlertContext.Provider>
    );
};

export const useAlerts = () => {
    const ctx = useContext(AlertContext);
    if (!ctx) throw new Error('useAlerts must be used inside AlertProvider');
    return ctx;
};

export default AlertContext;
