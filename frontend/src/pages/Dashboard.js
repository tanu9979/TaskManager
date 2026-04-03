import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import TaskList from '../components/TaskList';
import TaskDialog from '../components/TaskDialog';
import { Plus } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getAuthHeaders } from '../utils/auth';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`, {
        headers: getAuthHeaders()
      });
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowDialog(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowDialog(true);
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`, {
        headers: getAuthHeaders()
      });
      toast.success('Task deleted');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleTaskSaved = () => {
    setShowDialog(false);
    fetchTasks();
  };

  return (
    <div className="dashboard-grid">
      <Sidebar user={user} onLogout={onLogout} currentPage="dashboard" />
      
      <div className="main-content" style={{ padding: '48px' }}>
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="text-4xl sm:text-5xl tracking-tighter font-black" style={{ fontFamily: 'Chivo, sans-serif', marginBottom: '8px' }}>
              Tasks
            </h1>
            <p className="text-base" style={{ color: 'hsl(var(--secondary))' }}>
              Manage your tasks and reminders
            </p>
          </div>
          <Button
            onClick={handleCreateTask}
            className="rounded-none font-medium"
            style={{ background: 'hsl(var(--primary))', color: 'white', padding: '12px 24px' }}
            data-testid="create-task-button"
          >
            <Plus size={20} weight="bold" style={{ marginRight: '8px' }} />
            New Task
          </Button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '64px', color: 'hsl(var(--muted-foreground))' }}>
            Loading tasks...
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onRefresh={fetchTasks}
          />
        )}

        {showDialog && (
          <TaskDialog
            task={editingTask}
            onClose={() => setShowDialog(false)}
            onSaved={handleTaskSaved}
          />
        )}
      </div>
    </div>
  );
}