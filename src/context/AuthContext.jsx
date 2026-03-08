import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('boardwalk_token'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const validateToken = useCallback(async (jwt) => {
    console.log('[Auth] validateToken called');
    try {
      const res = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (!res.ok) throw new Error('Invalid token');
      const data = await res.json();
      const userData = data.user || data;
      console.log('[Auth] token valid, user:', userData.email || userData.name);
      setUser(userData);
      setToken(jwt);
      localStorage.setItem('boardwalk_token', jwt);
      return true;
    } catch {
      console.log('[Auth] token invalid, clearing');
      setUser(null);
      setToken(null);
      localStorage.removeItem('boardwalk_token');
      return false;
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem('boardwalk_token');
      if (storedToken) {
        console.log('[Auth] found token in localStorage');
        await validateToken(storedToken);
      } else {
        console.log('[Auth] no token found');
      }
      setLoading(false);
    };

    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Called after Google Sign-In succeeds on the frontend — sends id_token to backend
  const loginWithGoogle = useCallback(async (idToken) => {
    const res = await fetch(`${API_URL}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Google sign-in failed');
    }
    const { token: jwt, user: userData, isNewUser } = await res.json();
    localStorage.setItem('boardwalk_token', jwt);
    localStorage.setItem('boardwalk_just_logged_in', 'true');
    setToken(jwt);
    setUser(userData);
    return { isNewUser };
  }, []);

  const logout = useCallback(() => {
    if (token) {
      fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    setUser(null);
    setToken(null);
    localStorage.removeItem('boardwalk_token');
    navigate('/login');
  }, [token, navigate]);

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    loading,
    loginWithGoogle,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
