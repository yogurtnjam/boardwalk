import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import NavBar from './NavBar';
import LandingPage from '../pages/LandingPage';
import PlannerPage from '../pages/PlannerPage';
import StylistPage from '../pages/StylistPage';
import LoginPage from '../pages/LoginPage';
import ProfilePage from '../pages/ProfilePage';

function AppContent() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="min-h-screen">
      {!isLoginPage && <NavBar />}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={
          <ProtectedRoute><LandingPage /></ProtectedRoute>
        } />
        <Route path="/planner" element={
          <ProtectedRoute><PlannerPage /></ProtectedRoute>
        } />
        <Route path="/stylist" element={
          <ProtectedRoute><StylistPage /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><ProfilePage /></ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
