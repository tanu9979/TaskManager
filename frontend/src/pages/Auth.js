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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { email, password, name };
      
      const response = await axios.post(`${API}${endpoint}`, payload);
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');
      onAuth(response.data.token, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ width: '400px', padding: '48px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 className="text-4xl font-black tracking-tighter" style={{ fontFamily: 'Chivo, sans-serif', marginBottom: '8px' }}>
            Task Manager
          </h1>
          <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
            {isLogin ? 'Sign in to your account' : 'Create a new account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} data-testid="auth-form">
          {!isLogin && (
            <div style={{ marginBottom: '16px' }}>
              <Label htmlFor="name" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
                Name
              </Label>
              <div style={{ position: 'relative' }}>
                <User size={20} style={{ position: 'absolute', left: '12px', top: '10px', color: 'hsl(var(--muted-foreground))' }} />
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                  className="rounded-none"
                  style={{ paddingLeft: '40px', border: '1px solid hsl(var(--border))' }}
                  data-testid="auth-name-input"
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <Label htmlFor="email" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
              Email
            </Label>
            <div style={{ position: 'relative' }}>
              <Envelope size={20} style={{ position: 'absolute', left: '12px', top: '10px', color: 'hsl(var(--muted-foreground))' }} />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-none"
                style={{ paddingLeft: '40px', border: '1px solid hsl(var(--border))' }}
                data-testid="auth-email-input"
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <Label htmlFor="password" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
              Password
            </Label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '12px', top: '10px', color: 'hsl(var(--muted-foreground))' }} />
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="rounded-none"
                style={{ paddingLeft: '40px', border: '1px solid hsl(var(--border))' }}
                data-testid="auth-password-input"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-none font-medium"
            style={{ background: 'hsl(var(--primary))', color: 'white', padding: '12px', marginBottom: '16px' }}
            data-testid="auth-submit-button"
          >
            <SignIn size={20} style={{ marginRight: '8px' }} />
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </Button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm"
            style={{ color: 'hsl(var(--primary))', textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer' }}
            data-testid="auth-toggle-button"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}