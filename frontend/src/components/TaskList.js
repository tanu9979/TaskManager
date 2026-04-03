import axios from 'axios';
import { Trash, PencilSimple, CheckCircle, Circle, Clock } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getAuthHeaders } from '../utils/auth';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TaskList({ tasks, onEdit, onDelete, onRefresh }) {
  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await axios.put(
        `${API}/tasks/${task.id}`,
        { status: newStatus },
        { headers: getAuthHeaders() }
      );
      toast.success(`Task marked as ${newStatus}`);
      onRefresh();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  if (tasks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '64px' }} data-testid="empty-tasks">
        <img
          src="https://images.unsplash.com/photo-1449247709967-d4461a6a6103?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODd8MHwxfHNlYXJjaHwxfHxjYWxtJTIwbWluaW1hbGlzdCUyMGxhbmRzY2FwZSUyMGRlc2t8ZW58MHx8fHwxNzc1MTk2NTkyfDA&ixlib=rb-4.1.0&q=85"
          alt="No tasks"
          style={{ width: '200px', height: '120px', objectFit: 'cover', margin: '0 auto 24px', opacity: 0.3 }}
        />
        <h3 className="text-xl font-bold" style={{ marginBottom: '8px', fontFamily: 'Chivo, sans-serif' }}>
          No tasks yet
        </h3>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Create your first task to get started</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '16px' }} data-testid="task-list">
      {tasks.map(task => (
        <div
          key={task.id}
          className={`task-card priority-${task.priority}`}
          style={{ padding: '20px', position: 'relative' }}
          data-testid={`task-${task.id}`}
        >
          <div style={{ display: 'flex', gap: '16px', alignItems: 'start' }}>
            <button
              onClick={() => handleToggleStatus(task)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', color: task.status === 'completed' ? 'hsl(var(--success))' : 'hsl(var(--muted))' }}
              data-testid={`task-toggle-${task.id}`}
            >
              {task.status === 'completed' ? <CheckCircle size={24} weight="fill" /> : <Circle size={24} />}
            </button>

            <div style={{ flex: 1 }}>
              <h3
                className="text-xl font-bold"
                style={{
                  fontFamily: 'Chivo, sans-serif',
                  marginBottom: '8px',
                  textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                  opacity: task.status === 'completed' ? 0.6 : 1
                }}
              >
                {task.title}
              </h3>
              {task.description && (
                <p className="text-base" style={{ color: 'hsl(var(--secondary))', marginBottom: '12px' }}>
                  {task.description}
                </p>
              )}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="text-xs uppercase tracking-[0.2em] font-bold">
                    Priority:
                  </span>
                  <span
                    style={{
                      padding: '2px 8px',
                      background: task.priority === 'high' ? 'hsl(var(--destructive))' : 
                                 task.priority === 'medium' ? 'hsl(var(--warning))' : 'hsl(var(--muted))',
                      color: task.priority === 'low' ? 'hsl(var(--foreground))' : 'white',
                      fontWeight: '600'
                    }}
                  >
                    {task.priority.toUpperCase()}
                  </span>
                </div>
                {task.due_date && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="text-xs uppercase tracking-[0.2em] font-bold">Due:</span>
                    <span>{formatDate(task.due_date)}</span>
                  </div>
                )}
                {task.reminder_time && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={14} />
                    <span>{formatDate(task.reminder_time)} at {formatTime(task.reminder_time)}</span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                onClick={() => onEdit(task)}
                variant="outline"
                size="sm"
                className="rounded-none"
                style={{ border: '1px solid hsl(var(--border))' }}
                data-testid={`edit-task-${task.id}`}
              >
                <PencilSimple size={16} />
              </Button>
              <Button
                onClick={() => onDelete(task.id)}
                variant="outline"
                size="sm"
                className="rounded-none"
                style={{ border: '1px solid hsl(var(--destructive))', color: 'hsl(var(--destructive))' }}
                data-testid={`delete-task-${task.id}`}
              >
                <Trash size={16} />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}