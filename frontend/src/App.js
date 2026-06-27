import React, { useState, lazy, Suspense, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth }   from './context/AuthContext';
import { AlertProvider }           from './context/AlertContext';
import { ThemeProvider }           from './context/ThemeContext';
import Sidebar        from './components/Sidebar';
import TopBar         from './components/TopBar';
import EmergencyAlert from './components/EmergencyAlert';
import Login          from './pages/Login';
import './index.css';

// Lazy-loaded pages
const Home               = lazy(() => import('./pages/Home'));
const Analytics          = lazy(() => import('./pages/Analytics'));
const Alerts             = lazy(() => import('./pages/Alerts'));
const CityMap            = lazy(() => import('./pages/CityMap'));
const AIInsights         = lazy(() => import('./pages/AIInsights'));
const DisasterManagement = lazy(() => import('./pages/DisasterManagement'));
const AdminPanel         = lazy(() => import('./pages/AdminPanel'));
const CitizenPortal      = lazy(() => import('./pages/CitizenPortal'));
const SmartParking       = lazy(() => import('./pages/SmartParking'));
const ModuleDashboard    = lazy(() => import('./pages/ModuleDashboard'));
const Settings           = lazy(() => import('./pages/Settings'));

const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: '12px', color: 'var(--text-500)' }}>
    <div style={{ width: '20px', height: '20px', border: '2px solid var(--border-2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <span style={{ fontSize: '13px' }}>Loading…</span>
  </div>
);

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.16 }}
  >
    {children}
  </motion.div>
);

const ProtectedRoute = ({ children }) => {
  const { isAuth } = useAuth();
  return isAuth ? children : <Navigate to="/login" replace />;
};

const AppShell = () => {
  const { isAuth }                = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const toggleSidebar             = useCallback(() => setCollapsed(p => !p), []);
  const sidebarWidth              = collapsed ? 72 : 260;

  if (!isAuth) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*"      element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AlertProvider>
      <div className="app-shell">
        <Sidebar collapsed={collapsed} onToggle={toggleSidebar} />

        {/* main-area shifts right of the fixed sidebar */}
        <motion.div
          className="main-area"
          animate={{ marginLeft: sidebarWidth }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{ minHeight: '100vh', minWidth: 0 }}
        >
          {/* TopBar: sticky inside main-area — NO extra marginLeft needed */}
          <TopBar onMenuToggle={toggleSidebar} />

          <EmergencyAlert />

          <div className="page-content">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/"            element={<ProtectedRoute><PageTransition><Home /></PageTransition></ProtectedRoute>} />
                <Route path="/map"         element={<ProtectedRoute><PageTransition><CityMap /></PageTransition></ProtectedRoute>} />
                <Route path="/analytics"   element={<ProtectedRoute><PageTransition><Analytics /></PageTransition></ProtectedRoute>} />
                <Route path="/ai"          element={<ProtectedRoute><PageTransition><AIInsights /></PageTransition></ProtectedRoute>} />
                <Route path="/alerts"      element={<ProtectedRoute><PageTransition><Alerts /></PageTransition></ProtectedRoute>} />
                <Route path="/disaster"    element={<ProtectedRoute><PageTransition><DisasterManagement /></PageTransition></ProtectedRoute>} />
                <Route path="/citizen"     element={<ProtectedRoute><PageTransition><CitizenPortal /></PageTransition></ProtectedRoute>} />
                <Route path="/parking"     element={<ProtectedRoute><PageTransition><SmartParking /></PageTransition></ProtectedRoute>} />
                <Route path="/admin"       element={<ProtectedRoute><PageTransition><AdminPanel /></PageTransition></ProtectedRoute>} />
                <Route path="/settings"    element={<ProtectedRoute><PageTransition><Settings /></PageTransition></ProtectedRoute>} />
                <Route path="/traffic"     element={<ProtectedRoute><PageTransition><ModuleDashboard module="traffic" /></PageTransition></ProtectedRoute>} />
                <Route path="/energy"      element={<ProtectedRoute><PageTransition><ModuleDashboard module="energy" /></PageTransition></ProtectedRoute>} />
                <Route path="/water"       element={<ProtectedRoute><PageTransition><ModuleDashboard module="water" /></PageTransition></ProtectedRoute>} />
                <Route path="/waste"       element={<ProtectedRoute><PageTransition><ModuleDashboard module="waste" /></PageTransition></ProtectedRoute>} />
                <Route path="/healthcare"  element={<ProtectedRoute><PageTransition><ModuleDashboard module="healthcare" /></PageTransition></ProtectedRoute>} />
                <Route path="/environment" element={<ProtectedRoute><PageTransition><ModuleDashboard module="environment" /></PageTransition></ProtectedRoute>} />
                <Route path="/emergency"   element={<ProtectedRoute><PageTransition><ModuleDashboard module="emergency" /></PageTransition></ProtectedRoute>} />
                <Route path="/login"       element={<Navigate to="/" replace />} />
                <Route path="*"            element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>

          <footer style={{ padding: '12px 32px', borderTop: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-500)' }}>
            <span>SmartCity OS v2.0 — Enterprise Platform</span>
            <span>&copy; 2026 Advanced Infrastructure Division</span>
          </footer>
        </motion.div>
      </div>
    </AlertProvider>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
