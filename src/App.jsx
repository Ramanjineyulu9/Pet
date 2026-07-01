import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './views/Login';
import Register from './views/Register';
import Landing from './views/Landing';
import Dashboard from './views/Dashboard';
import TableManagement from './views/TableManagement';
import Billing from './views/Billing';
import KOT from './views/KOT';
import MenuManagement from './views/MenuManagement';
import Reports from './views/Reports';
import Settings from './views/Settings';
import BakeryDashboard from './views/BakeryDashboard';
import BakeryBilling from './views/BakeryBilling';
import BakeryCalendar from './views/BakeryCalendar';
import Inventory from './views/Inventory';

function PublicRoot() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Landing />;
}

function PrivateApp() {
  const { user, isAuthenticated, loading, businessType } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const r = user?.role;
  const isBakery = businessType === 'bakery';

  return (
    <AppProvider>
      <div className="layout">
        <Sidebar />
        <Routes>
          {/* Restaurant Routes */}
          {(r === 'admin' || r === 'manager') && !isBakery && <Route path="/dashboard" element={<Dashboard />} />}
          
          {(r === 'admin' || r === 'manager' || r === 'bearer') && !isBakery && (
            <>
              <Route path="/tables" element={<TableManagement />} />
              <Route path="/billing" element={<Billing />} />
            </>
          )}
          
          {(r === 'admin' || r === 'manager' || r === 'kitchen') && !isBakery && <Route path="/kot" element={<KOT />} />}
          
          {/* Bakery Routes */}
          {(r === 'admin' || r === 'manager') && isBakery && <Route path="/bakery-dashboard" element={<BakeryDashboard />} />}
          {(r === 'admin' || r === 'manager' || r === 'bearer') && isBakery && <Route path="/bakery-billing" element={<BakeryBilling />} />}
          {(r === 'admin' || r === 'manager' || r === 'kitchen') && isBakery && <Route path="/bakery-calendar" element={<BakeryCalendar />} />}
          
          {/* Shared Routes */}
          {(r === 'admin' || r === 'manager') && (
            <>
              <Route path="/menu" element={<MenuManagement />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/inventory" element={<Inventory />} />
            </>
          )}
          
          {r === 'admin' && <Route path="/settings" element={<Settings />} />}

          {/* Catch-all redirect to role-specific home */}
          <Route path="*" element={<Navigate to={isBakery ? '/bakery-dashboard' : (r === 'kitchen' ? '/kot' : r === 'bearer' ? '/tables' : '/dashboard')} replace />} />
        </Routes>
      </div>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicRoot />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Private App Routes */}
          <Route path="/*" element={<PrivateApp />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
