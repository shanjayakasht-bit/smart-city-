import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const loadFromStorage = () => {
    try {
        const user         = JSON.parse(localStorage.getItem('user') || 'null');
        const accessToken  = localStorage.getItem('accessToken')  || null;
        const refreshToken = localStorage.getItem('refreshToken') || null;
        return { user, accessToken, refreshToken };
    } catch {
        return { user: null, accessToken: null, refreshToken: null };
    }
};

export const AuthProvider = ({ children }) => {
    const [authState, setAuthState] = useState(loadFromStorage);
    const [loading,   setLoading]   = useState(false);
    const [error,     setError]     = useState(null);

    const persist = (data) => {
        localStorage.setItem('user',         JSON.stringify(data.user));
        localStorage.setItem('accessToken',  data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        setAuthState(data);
    };

    const clearAuth = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setAuthState({ user: null, accessToken: null, refreshToken: null });
    };

    const login = useCallback(async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.post('/auth/login', { email, password });
            persist({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken });
            return data.user;
        } catch (err) {
            const msg = err.response?.data?.message || 'Login failed';
            setError(msg);
            throw new Error(msg);
        } finally {
            setLoading(false);
        }
    }, []);

    const register = useCallback(async (username, email, password) => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.post('/auth/register', { username, email, password });
            return data;
        } catch (err) {
            const msg = err.response?.data?.message || 'Registration failed';
            setError(msg);
            throw new Error(msg);
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout', { refreshToken: authState.refreshToken });
        } catch { /* ignore */ } finally {
            clearAuth();
        }
    }, [authState.refreshToken]);

    return (
        <AuthContext.Provider value={{
            user:         authState.user,
            accessToken:  authState.accessToken,
            isAuth:       !!authState.user,
            loading,
            error,
            login,
            register,
            logout,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
};

export default AuthContext;
