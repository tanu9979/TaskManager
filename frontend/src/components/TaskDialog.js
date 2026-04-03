import { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { getAuthHeaders } from '../utils/auth';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TaskDialog({ task, onClose, onSaved }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('pending');
  const [dueDate, setDueDate] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setPriority(task.priority || 'medium');
      setStatus(task.status || 'pending');
      setDueDate(task.due_date ? new Date(task.due_date).toISOString().slice(0, 16) : '');
      setReminderTime(task.reminder_time ? new Date(task.reminder_time).toISOString().slice(0, 16) : '');
    }
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        title,
        description,
        priority,
        status,
        due_date: dueDate ? new Date(dueDate).toISOString() : null,
        reminder_time: reminderTime ? new Date(reminderTime).toISOString() : null
      };

      if (task?.id) {
        await axios.put(`${API}/tasks/${task.id}`, payload, {
          headers: getAuthHeaders()
        });
        toast.success('Task updated');
      } else {
        await axios.post(`${API}/tasks`, payload, {
          headers: getAuthHeaders()
        });
        toast.success('Task created');
      }
      onSaved();
    } catch (error) {
      toast.error('Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
      onClick={onClose}
      data-testid="task-dialog"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          border: '1px solid hsl(var(--foreground))',
          boxShadow: '4px 4px 0 hsl(var(--foreground))',
          width: '600px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <div style={{ padding: '24px', borderBottom: '1px solid hsl(var(--border))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'Chivo, sans-serif' }}>
            {task?.id ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }} data-testid="close-dialog">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <Label htmlFor="title" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
              Title *
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="rounded-none"
              style={{ border: '1px solid hsl(var(--border))' }}
              data-testid="task-title-input"
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Label htmlFor="description" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-none"
              style={{ border: '1px solid hsl(var(--border))', minHeight: '100px' }}
              data-testid="task-description-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <Label htmlFor="priority" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
                Priority
              </Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="rounded-none" style={{ border: '1px solid hsl(var(--border))' }} data-testid="task-priority-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
                Status
              </Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="rounded-none" style={{ border: '1px solid hsl(var(--border))' }} data-testid="task-status-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Label htmlFor="dueDate" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
              Due Date
            </Label>
            <Input
              id="dueDate"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-none"
              style={{ border: '1px solid hsl(var(--border))' }}
              data-testid="task-due-date-input"
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <Label htmlFor="reminderTime" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
              Reminder Time
            </Label>
            <Input
              id="reminderTime"
              type="datetime-local"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="rounded-none"
              style={{ border: '1px solid hsl(var(--border))' }}
              data-testid="task-reminder-input"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="rounded-none font-medium"
              style={{ border: '1px solid hsl(var(--foreground))' }}
              data-testid="cancel-task-button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-none font-medium"
              style={{ background: 'hsl(var(--primary))', color: 'white', padding: '12px 24px' }}
              data-testid="save-task-button"
            >
              {loading ? 'Saving...' : 'Save Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
