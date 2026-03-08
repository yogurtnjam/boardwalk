import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import NavBar from './NavBar';
import LandingPage from '../pages/LandingPage';
import PlannerPage from '../pages/PlannerPage';
import StylistPage from '../pages/StylistPage';
import LoginPage from '../pages/LoginPage';
import ProfilePage from '../pages/ProfilePage';

function BobaToast() {
  const { isAuthenticated, user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [hiding, setHiding] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !user || shown.current) return;
    const flag = localStorage.getItem('boardwalk_just_logged_in');
    if (!flag) return;
    localStorage.removeItem('boardwalk_just_logged_in');
    shown.current = true;
    setVisible(true);
    const timer = setTimeout(() => {
      setHiding(true);
      setTimeout(() => { setVisible(false); setHiding(false); }, 1000);
    }, 2000);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user]);

  const dismiss = () => {
    setHiding(true);
    setTimeout(() => { setVisible(false); setHiding(false); }, 1000);
  };

  if (!visible) return null;

  const firstName = user?.name?.split(' ')[0];
  const greeting = firstName
    ? `Welcome back, ${firstName}! Ready to find your next look?`
    : 'Welcome back! Ready to find your next look?';

  return (
    <div
      className={`boba-toast${hiding ? ' boba-toast-hiding' : ''}`}
      onClick={dismiss}
    >
      <div className="boba-toast-avatar">
        <svg width="32" height="42" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="30" y="2" width="4" height="35" rx="2" fill="#E85D75"/>
          <rect x="28" y="0" width="8" height="6" rx="3" fill="#E85D75"/>
          <path d="M8 25 L12 72 C12 75 15 78 20 78 L40 78 C45 78 48 75 48 72 L52 25 Z" fill="#FFF8F0" stroke="#E8D5C0" strokeWidth="1.5"/>
          <path d="M10 30 L13 68 C13 72 16 75 20 75 L40 75 C44 75 47 72 47 68 L50 30 Z" fill="#D4956A" opacity="0.6"/>
          <circle cx="20" cy="68" r="4" fill="#3D2B1F"/>
          <circle cx="30" cy="70" r="4" fill="#3D2B1F"/>
          <circle cx="40" cy="68" r="4" fill="#3D2B1F"/>
          <circle cx="23" cy="44" r="3" fill="#3D2B1F"/>
          <circle cx="37" cy="44" r="3" fill="#3D2B1F"/>
          <circle cx="24.5" cy="43" r="1.2" fill="#FFFFFF"/>
          <circle cx="38.5" cy="43" r="1.2" fill="#FFFFFF"/>
          <ellipse cx="17" cy="49" rx="4" ry="2.5" fill="#FFB5B5" opacity="0.5"/>
          <ellipse cx="43" cy="49" rx="4" ry="2.5" fill="#FFB5B5" opacity="0.5"/>
          <path d="M26 50 Q30 55 34 50" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
          <path d="M6 23 L54 23 L52 28 L8 28 Z" fill="#FFFFFF" stroke="#E8D5C0" strokeWidth="1.5"/>
        </svg>
      </div>
      <div className="boba-toast-bubble">
        <span>{greeting}</span>
      </div>
    </div>
  );
}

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
      <BobaToast />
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
