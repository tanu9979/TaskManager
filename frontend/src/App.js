import { useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Auth from './pages/Auth';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import CalendarView from './pages/CalendarView';
import Notes from './pages/Notes';
import Timer from './pages/Timer';

function AppRouter() {
  const location = useLocation();
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  
  // Synchronously check for session_id in URL hash - must happen before routing
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  const handleAuth = (authToken, authUser) => {
    if (authToken) {
      localStorage.setItem('token', authToken);
      setToken(authToken);
    }
    if (authUser) {
      localStorage.setItem('user', JSON.stringify(authUser));
      setUser(authUser);
    }
  };

  const handleLogout = async () => {
    try {
      // Call logout API if using session cookies
      const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
      await fetch(`${BACKEND_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout API failed:', error);
    }
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = token || user;

  return (
    <Routes>
      <Route
        path="/"
        element={!isAuthenticated ? <Auth onAuth={handleAuth} /> : <Navigate to="/dashboard" />}
      />
      <Route
        path="/dashboard"
        element={isAuthenticated ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
      />
      <Route
        path="/calendar"
        element={isAuthenticated ? <CalendarView user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
      />
      <Route
        path="/notes"
        element={isAuthenticated ? <Notes user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
      />
      <Route
        path="/timer"
        element={isAuthenticated ? <Timer user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
      />
    </Routes>
  );
}

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </>
  );
}

export default App;