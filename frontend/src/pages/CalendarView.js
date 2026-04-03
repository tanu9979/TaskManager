import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getAuthHeaders } from '../utils/auth';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CalendarView({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState([]);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`, {
        headers: getAuthHeaders()
      });
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    generateCalendar();
  }, [currentDate, tasks]);

  const generateCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayTasks = tasks.filter(task => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        return taskDate.getDate() === day &&
               taskDate.getMonth() === month &&
               taskDate.getFullYear() === year;
      });
      days.push({ day, date, tasks: dayTasks });
    }

    setCalendarDays(days);
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="dashboard-grid">
      <Sidebar user={user} onLogout={onLogout} currentPage="calendar" />
      
      <div className="main-content" style={{ padding: '48px' }}>
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="text-4xl sm:text-5xl tracking-tighter font-black" style={{ fontFamily: 'Chivo, sans-serif', marginBottom: '8px' }}>
              Calendar
            </h1>
            <p className="text-base" style={{ color: 'hsl(var(--secondary))' }}>
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              onClick={prevMonth}
              variant="outline"
              className="rounded-none"
              style={{ border: '1px solid hsl(var(--foreground))' }}
              data-testid="calendar-prev-button"
            >
              <CaretLeft size={20} />
            </Button>
            <Button
              onClick={nextMonth}
              variant="outline"
              className="rounded-none"
              style={{ border: '1px solid hsl(var(--foreground))' }}
              data-testid="calendar-next-button"
            >
              <CaretRight size={20} />
            </Button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0' }} data-testid="calendar-grid">
          {DAYS.map(day => (
            <div key={day} className="calendar-header" style={{ padding: '12px', textAlign: 'center' }}>
              {day}
            </div>
          ))}
          {calendarDays.map((dayData, index) => (
            <div
              key={index}
              className="calendar-day"
              style={{
                padding: '8px',
                opacity: dayData ? 1 : 0
              }}
              data-testid={dayData ? `calendar-day-${dayData.day}` : undefined}
            >
              {dayData && (
                <>
                  <div style={{ fontWeight: '600', marginBottom: '8px', fontSize: '14px' }}>
                    {dayData.day}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {dayData.tasks.slice(0, 3).map(task => (
                      <div
                        key={task.id}
                        style={{
                          padding: '4px 8px',
                          background: task.priority === 'high' ? 'hsl(var(--destructive))' : 
                                     task.priority === 'medium' ? 'hsl(var(--warning))' : 'hsl(var(--muted))',
                          color: task.priority === 'low' ? 'hsl(var(--foreground))' : 'white',
                          fontSize: '12px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                        data-testid={`calendar-task-${task.id}`}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayData.tasks.length > 3 && (
                      <div style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', paddingLeft: '8px' }}>
                        +{dayData.tasks.length - 3} more
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}