import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import NavBar from './NavBar';
import LandingPage from '../pages/LandingPage';
import PlannerPage from '../pages/PlannerPage';
import StylistPage from '../pages/StylistPage';
import LoginPage from '../pages/LoginPage';
import ProfilePage from '../pages/ProfilePage';
import GalleryPage from '../pages/GalleryPage';
import OnboardingPage from '../pages/OnboardingPage';

function AppContent() {
  const location = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const hideNav = location.pathname === '/login' || location.pathname === '/onboarding';

  // Redirect authenticated users who haven't completed onboarding
  if (!loading && isAuthenticated && user && !user.stylePreferences?.onboardingComplete
      && location.pathname !== '/onboarding' && location.pathname !== '/login') {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen">
      {!hideNav && <NavBar />}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
        <Route path="/" element={
          <ProtectedRoute><LandingPage /></ProtectedRoute>
        } />
        <Route path="/planner" element={
          <ProtectedRoute><PlannerPage /></ProtectedRoute>
        } />
        <Route path="/stylist" element={
          <ProtectedRoute><StylistPage /></ProtectedRoute>
        } />
        <Route path="/gallery" element={
          <ProtectedRoute><GalleryPage /></ProtectedRoute>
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
