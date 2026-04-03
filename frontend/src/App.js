import { useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Auth from './pages/Auth';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import CalendarView from './pages/CalendarView';
import Notes from './pages/Notes';

function AppRouter() {
  const location = useLocation();
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  
  // Synchronously check for session_id in URL hash - must happen before routing
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  const handleAuth = (authToken, authUser) => {
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(authUser));
    setToken(authToken);
    setUser(authUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={!token && !user ? <Auth onAuth={handleAuth} /> : <Navigate to="/dashboard" />}
      />
      <Route
        path="/dashboard"
        element={token || user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
      />
      <Route
        path="/calendar"
        element={token || user ? <CalendarView user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
      />
      <Route
        path="/notes"
        element={token || user ? <Notes user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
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