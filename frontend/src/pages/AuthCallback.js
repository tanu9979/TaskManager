import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AuthCallback() {
  const hasProcessed = useRef(false);

  useEffect(() => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processSession = async () => {
      try {
        const hash = window.location.hash;
        const params = new URLSearchParams(hash.substring(1));
        const sessionId = params.get('session_id');

        console.log('[AuthCallback] Processing session_id:', sessionId);

        if (!sessionId) {
          console.error('[AuthCallback] No session_id found in URL');
          window.location.href = '/';
          return;
        }

        console.log('[AuthCallback] Calling session endpoint...');
        
        // Try without credentials first due to CORS proxy issue
        const response = await fetch(`${API}/auth/session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          // Remove credentials: 'include' to avoid CORS wildcard issue
          redirect: 'follow',
          body: JSON.stringify({ session_id: sessionId })
        });

        console.log('[AuthCallback] Response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('[AuthCallback] Session exchange failed:', response.status, errorText);
          throw new Error(`Session exchange failed: ${response.status}`);
        }

        const data = await response.json();
        console.log('[AuthCallback] Session response:', data);
        
        const user = data.user;
        
        if (!user || !user.email) {
          console.error('[AuthCallback] Invalid user data received:', user);
          throw new Error('Invalid user data');
        }
        
        // Store user data
        localStorage.setItem('user', JSON.stringify(user));
        console.log('[AuthCallback] User stored in localStorage:', user);
        
        // Show success message
        toast.success(`Welcome, ${user.name}!`);
        
        // Small delay to show toast, then redirect
        setTimeout(() => {
          console.log('[AuthCallback] Redirecting to dashboard...');
          window.location.href = '/dashboard';
        }, 800);
        
      } catch (error) {
        console.error('[AuthCallback] Session exchange error:', error);
        toast.error('Authentication failed. Please try email/password login.');
        
        // Clear any partial state
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        
        // Redirect to login after a delay
        setTimeout(() => {
          window.location.href = '/';
        }, 2500);
      }
    };

    processSession();
  }, []);

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      background: 'hsl(var(--accent))'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ 
          width: '48px', 
          height: '48px', 
          border: '4px solid hsl(var(--primary))', 
          borderTopColor: 'transparent', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite',
          margin: '0 auto 16px'
        }} />
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Completing authentication...</p>
        <p style={{ fontSize: '12px', marginTop: '16px', color: 'hsl(var(--muted-foreground))' }}>
          This may take a few seconds
        </p>
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
