import { Link } from 'react-router-dom';
import { List, Calendar, Note, SignOut, User } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';

export default function Sidebar({ user, onLogout, currentPage }) {
  const navItems = [
    { id: 'dashboard', label: 'Tasks', icon: List, path: '/dashboard' },
    { id: 'calendar', label: 'Calendar', icon: Calendar, path: '/calendar' },
    { id: 'notes', label: 'Notes', icon: Note, path: '/notes' }
  ];

  return (
    <div className="sidebar" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ padding: '32px 24px', borderBottom: '1px solid hsl(var(--border))' }}>
        <h2 className="text-2xl font-black tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>
          TaskHub
        </h2>
      </div>

      <div style={{ padding: '16px', borderBottom: '1px solid hsl(var(--border))' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'hsl(var(--accent))', border: '1px solid hsl(var(--border))' }}>
          <div style={{ width: '40px', height: '40px', background: 'hsl(var(--primary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="text-sm font-semibold" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
            <div className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
                color: isActive ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                background: isActive ? 'hsl(var(--accent))' : 'transparent',
                border: isActive ? '1px solid hsl(var(--primary))' : '1px solid transparent',
                fontWeight: isActive ? '600' : '500',
                transition: 'all 200ms ease-in-out'
              }}
              data-testid={`nav-${item.id}`}
            >
              <Icon size={20} weight={isActive ? 'fill' : 'regular'} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '24px 16px', borderTop: '1px solid hsl(var(--border))' }}>
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full rounded-none font-medium"
          style={{ border: '1px solid hsl(var(--foreground))', color: 'hsl(var(--foreground))' }}
          data-testid="logout-button"
        >
          <SignOut size={20} style={{ marginRight: '8px' }} />
          Sign Out
        </Button>
      </div>
    </div>
  );
}