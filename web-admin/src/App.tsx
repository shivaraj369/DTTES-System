import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import { AuthProvider, useAuth } from './services/authService';
import LoginPage from './components/LoginPage';
import OfficerLoginPage from './components/OfficerLoginPage';
import Dashboard from './components/Dashboard';
import SuspiciousActivities from './components/SuspiciousActivities';
import VehicleVerification from './components/VehicleVerification';
import AnalyticsPage from './components/AnalyticsPage';
import ChallanPage from './components/ChallanPage';
import BehavioralAnalytics from './components/BehavioralAnalytics';
import Diagnostics from './components/Diagnostics';
import './App.scss';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/officer/login" element={<OfficerLoginPage />} />
      <Route path="/diagnostics" element={<Diagnostics />} />
      
      <Route
        path="/dashboard"
        element={user ? <Dashboard /> : <Navigate to="/login" />}
      />
      <Route
        path="/admin/dashboard"
        element={user ? <Dashboard /> : <Navigate to="/admin/login" />}
      />
      <Route
        path="/officer/dashboard"
        element={user ? <Dashboard /> : <Navigate to="/officer/login" />}
      />
      
      <Route
        path="/suspicious-activities"
        element={user ? <SuspiciousActivities /> : <Navigate to="/login" />}
      />
      <Route
        path="/admin/suspicious-activities"
        element={user ? <SuspiciousActivities /> : <Navigate to="/admin/login" />}
      />
      <Route
        path="/officer/suspicious-activities"
        element={user ? <SuspiciousActivities /> : <Navigate to="/officer/login" />}
      />
      
      <Route
        path="/vehicle-verification"
        element={user ? <VehicleVerification /> : <Navigate to="/login" />}
      />
      <Route
        path="/admin/vehicle-verification"
        element={user ? <VehicleVerification /> : <Navigate to="/admin/login" />}
      />
      <Route
        path="/officer/vehicle-verification"
        element={user ? <VehicleVerification /> : <Navigate to="/officer/login" />}
      />
      
      <Route
        path="/analytics"
        element={user ? <AnalyticsPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/admin/analytics"
        element={user ? <AnalyticsPage /> : <Navigate to="/admin/login" />}
      />
      
      <Route
        path="/challans"
        element={user ? <ChallanPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/admin/challans"
        element={user ? <ChallanPage /> : <Navigate to="/admin/login" />}
      />
      <Route
        path="/officer/challans"
        element={user ? <ChallanPage /> : <Navigate to="/officer/login" />}
      />
      
      <Route
        path="/behavioral-analytics"
        element={user ? <BehavioralAnalytics /> : <Navigate to="/login" />}
      />
      <Route
        path="/admin/behavioral-analytics"
        element={user ? <BehavioralAnalytics /> : <Navigate to="/admin/login" />}
      />
      
      <Route
        path="/admin"
        element={user ? <Navigate to="/admin/dashboard" /> : <Navigate to="/admin/login" />}
      />
      <Route
        path="/officer"
        element={user ? <Navigate to="/officer/dashboard" /> : <Navigate to="/officer/login" />}
      />
      <Route
        path="/"
        element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />}
      />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1890ff',
        },
      }}
    >
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </ConfigProvider>
  );
};

export default App;
