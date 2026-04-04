import { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SignIn, User, Lock, Envelope } from '@phosphor-icons/react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Auth({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(false);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { email, password, name };
      
      const response = await axios.post(`${API}${endpoint}`, payload);
      toast.success(isLogin ? 'Welcome back!' : 'Account created!');
      onAuth(response.data.token, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <img
          src="https://images.unsplash.com/photo-1752391873033-839ff56ff6c6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjh8MHwxfHNlYXJjaHwxfHxkYXJrJTIwbW9kZXJuJTIwd29ya3NwYWNlJTIwZGVzayUyMG1vb2R5JTIwbGlnaHRpbmd8ZW58MHx8fHwxNzc1Mjk3OTMzfDA&ixlib=rb-4.1.0&q=85"
          alt="Workspace"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      
      <div className="auth-right">
        <div className="auth-card" style={{ padding: '48px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter uppercase" style={{ fontFamily: 'Chivo, sans-serif', marginBottom: '8px', color: '#F59E0B' }}>
              TaskHub
            </h1>
            <p className="text-sm" style={{ color: '#9CA3AF' }}>
              {isLogin ? 'Sign in to continue' : 'Create your account'}
            </p>
          </div>

          <form onSubmit={handleSubmit} data-testid="auth-form">
            {!isLogin && (
              <div style={{ marginBottom: '16px' }}>
                <Label htmlFor="name" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block', color: '#F9FAFB' }}>
                  Name
                </Label>
                <div style={{ position: 'relative' }}>
                  <User size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={!isLogin}
                    className="rounded-lg"
                    style={{ paddingLeft: '40px', background: '#050505', border: '1px solid rgba(255,255,255,0.08)', color: '#F9FAFB', height: '44px' }}
                    data-testid="auth-name-input"
                  />
                </div>
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <Label htmlFor="email" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block', color: '#F9FAFB' }}>
                Email
              </Label>
              <div style={{ position: 'relative' }}>
                <Envelope size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="rounded-lg"
                  style={{ paddingLeft: '40px', background: '#050505', border: '1px solid rgba(255,255,255,0.08)', color: '#F9FAFB', height: '44px' }}
                  data-testid="auth-email-input"
                />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <Label htmlFor="password" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block', color: '#F9FAFB' }}>
                Password
              </Label>
              <div style={{ position: 'relative' }}>
                <Lock size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="rounded-lg"
                  style={{ paddingLeft: '40px', background: '#050505', border: '1px solid rgba(255,255,255,0.08)', color: '#F9FAFB', height: '44px' }}
                  data-testid="auth-password-input"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg font-medium"
              style={{ background: '#F59E0B', color: '#050505', padding: '12px', marginBottom: '16px', height: '44px', fontWeight: '600', border: '1px solid rgba(255,255,255,0.1)' }}
              data-testid="auth-submit-button"
            >
              <SignIn size={20} weight="duotone" style={{ marginRight: '8px' }} />
              {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
            </Button>

            <div style={{ position: 'relative', margin: '24px 0' }}>
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ position: 'relative', textAlign: 'center' }}>
                <span style={{ background: '#121212', padding: '0 16px', color: '#9CA3AF', fontSize: '14px' }}>
                  OR
                </span>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleGoogleLogin}
              variant="outline"
              className="w-full rounded-lg font-medium"
              style={{ border: '1px solid rgba(255,255,255,0.08)', padding: '12px', background: '#1A1A1A', color: '#F9FAFB', height: '44px' }}
              data-testid="google-login-button"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm"
              style={{ color: '#F59E0B', textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer' }}
              data-testid="auth-toggle-button"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
