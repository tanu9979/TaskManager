import { Link } from 'react-router-dom';
import { List, Calendar, Note, SignOut, Timer } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';

export default function Sidebar({ user, onLogout, currentPage }) {
  const navItems = [
    { id: 'dashboard', label: 'Tasks', icon: List, path: '/dashboard' },
    { id: 'calendar', label: 'Calendar', icon: Calendar, path: '/calendar' },
    { id: 'notes', label: 'Notes', icon: Note, path: '/notes' },
    { id: 'timer', label: 'Timer', icon: Timer, path: '/timer' }
  ];

  return (
    <div className="sidebar" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ padding: '32px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <h2 className="text-2xl font-black tracking-tight uppercase" style={{ fontFamily: 'Chivo, sans-serif', color: '#F59E0B' }}>
          TaskHub
        </h2>
      </div>

      <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '0.5rem' }}>
          <div style={{ width: '40px', height: '40px', background: '#F59E0B', color: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', borderRadius: '0.5rem' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="text-sm font-semibold" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#F9FAFB' }}>
              {user?.name}
            </div>
            <div className="text-xs" style={{ color: '#9CA3AF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email}
            </div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '24px 16px' }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <Link
              key={item.id}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                marginBottom: '8px',
                textDecoration: 'none',
                color: isActive ? '#F59E0B' : '#F9FAFB',
                background: isActive ? '#1A1A1A' : 'transparent',
                border: isActive ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid transparent',
                fontWeight: isActive ? '600' : '500',
                borderRadius: '0.5rem',
                transition: 'all 200ms cubic-bezier(0.25, 1, 0.5, 1)'
              }}
              data-testid={`nav-${item.id}`}
            >
              <Icon size={20} weight={isActive ? 'duotone' : 'regular'} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '24px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full rounded-lg font-medium"
          style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#EF4444', background: '#1A1A1A', height: '40px' }}
          data-testid="logout-button"
        >
          <SignOut size={20} style={{ marginRight: '8px' }} />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
