import { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import { Play, Pause, ArrowsClockwise, Plus, Trash, Bell, BellSlash } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const WORK_TIME = 25 * 60;
const SHORT_BREAK = 5 * 60;
const LONG_BREAK = 15 * 60;

export default function Timer({ user, onLogout }) {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work');
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [activeTab, setActiveTab] = useState('pomodoro'); // pomodoro or alarms
  const [alarms, setAlarms] = useState([]);
  const [newAlarmTime, setNewAlarmTime] = useState('');
  const [newAlarmLabel, setNewAlarmLabel] = useState('');
  const intervalRef = useRef(null);
  const alarmCheckRef = useRef(null);

  // Load alarms from localStorage
  useEffect(() => {
    const savedAlarms = localStorage.getItem('alarms');
    if (savedAlarms) {
      setAlarms(JSON.parse(savedAlarms));
    }
  }, []);

  // Save alarms to localStorage
  useEffect(() => {
    localStorage.setItem('alarms', JSON.stringify(alarms));
  }, [alarms]);

  // Check alarms every second
  useEffect(() => {
    alarmCheckRef.current = setInterval(() => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      alarms.forEach(alarm => {
        if (alarm.enabled && alarm.time === currentTime && !alarm.triggered) {
          triggerAlarm(alarm);
        }
      });
    }, 1000);

    return () => {
      if (alarmCheckRef.current) {
        clearInterval(alarmCheckRef.current);
      }
    };
  }, [alarms]);

  const triggerAlarm = (alarm) => {
    // Play alarm sound
    const audio = new Audio('data:audio/wav;base64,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');
    for (let i = 0; i < 3; i++) {
      setTimeout(() => audio.play().catch(() => {}), i * 1000);
    }
    
    toast.success(`🔔 ${alarm.label || 'Alarm'}`, {
      duration: 10000,
      action: {
        label: 'Dismiss',
        onClick: () => {}
      }
    });

    // Mark as triggered and reset at next minute
    setAlarms(prev => prev.map(a => 
      a.id === alarm.id ? { ...a, triggered: true } : a
    ));
    
    setTimeout(() => {
      setAlarms(prev => prev.map(a => 
        a.id === alarm.id ? { ...a, triggered: false } : a
      ));
    }, 60000);
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    const audio = new Audio('data:audio/wav;base64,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');
    audio.play().catch(() => {});
    
    if (mode === 'work') {
      const newSessions = sessionsCompleted + 1;
      setSessionsCompleted(newSessions);
      
      if (newSessions % 4 === 0) {
        toast.success('🎉 Work session complete! Time for a long break!');
        setMode('longBreak');
        setTimeLeft(LONG_BREAK);
      } else {
        toast.success('✅ Work session complete! Time for a short break!');
        setMode('shortBreak');
        setTimeLeft(SHORT_BREAK);
      }
    } else {
      toast.success('💪 Break complete! Ready for another work session?');
      setMode('work');
      setTimeLeft(WORK_TIME);
    }
  };

  const handlePlayPause = () => setIsRunning(!isRunning);
  
  const handleReset = () => {
    setIsRunning(false);
    if (mode === 'work') setTimeLeft(WORK_TIME);
    else if (mode === 'shortBreak') setTimeLeft(SHORT_BREAK);
    else setTimeLeft(LONG_BREAK);
  };

  const switchMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    if (newMode === 'work') setTimeLeft(WORK_TIME);
    else if (newMode === 'shortBreak') setTimeLeft(SHORT_BREAK);
    else setTimeLeft(LONG_BREAK);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = mode === 'work' 
    ? ((WORK_TIME - timeLeft) / WORK_TIME) * 100
    : mode === 'shortBreak'
    ? ((SHORT_BREAK - timeLeft) / SHORT_BREAK) * 100
    : ((LONG_BREAK - timeLeft) / LONG_BREAK) * 100;

  const addAlarm = () => {
    if (!newAlarmTime) {
      toast.error('Please select a time');
      return;
    }

    const newAlarm = {
      id: Date.now(),
      time: newAlarmTime,
      label: newAlarmLabel || 'Alarm',
      enabled: true,
      triggered: false
    };

    setAlarms([...alarms, newAlarm]);
    setNewAlarmTime('');
    setNewAlarmLabel('');
    toast.success('Alarm created');
  };

  const toggleAlarm = (id) => {
    setAlarms(alarms.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const deleteAlarm = (id) => {
    setAlarms(alarms.filter(a => a.id !== id));
    toast.success('Alarm deleted');
  };

  return (
    <div className="dashboard-grid">
      <Sidebar user={user} onLogout={onLogout} currentPage="timer" />
      
      <div className="main-content" style={{ padding: '48px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <h1 className="text-4xl sm:text-5xl tracking-tighter font-black uppercase" style={{ fontFamily: 'Chivo, sans-serif', marginBottom: '8px', color: '#F59E0B' }}>
              Focus Timer
            </h1>
            <p className="text-base" style={{ color: '#9CA3AF' }}>
              Pomodoro • Alarms • Productivity
            </p>
          </div>

          {/* Tab Selector */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', background: '#121212', padding: '8px', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.05)' }}>
            <button
              onClick={() => setActiveTab('pomodoro')}
              style={{
                flex: 1,
                padding: '12px',
                background: activeTab === 'pomodoro' ? '#F59E0B' : 'transparent',
                color: activeTab === 'pomodoro' ? '#050505' : '#F9FAFB',
                border: 'none',
                borderRadius: '0.5rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
              data-testid="tab-pomodoro"
            >
              Pomodoro Timer
            </button>
            <button
              onClick={() => setActiveTab('alarms')}
              style={{
                flex: 1,
                padding: '12px',
                background: activeTab === 'alarms' ? '#F59E0B' : 'transparent',
                color: activeTab === 'alarms' ? '#050505' : '#F9FAFB',
                border: 'none',
                borderRadius: '0.5rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
              data-testid="tab-alarms"
            >
              Alarms ({alarms.filter(a => a.enabled).length})
            </button>
          </div>

          {activeTab === 'pomodoro' ? (
            <>
              {/* Pomodoro Content */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', background: '#121212', padding: '8px', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                {[
                  { id: 'work', label: 'Work' },
                  { id: 'shortBreak', label: 'Short Break' },
                  { id: 'longBreak', label: 'Long Break' }
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => switchMode(m.id)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: mode === m.id ? '#F59E0B' : 'transparent',
                      color: mode === m.id ? '#050505' : '#F9FAFB',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontWeight: '600',
                      fontSize: '14px',
                      cursor: 'pointer'
                    }}
                    data-testid={`mode-${m.id}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div style={{ background: '#121212', borderRadius: '1.5rem', padding: '64px 48px', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '4px 4px 12px rgba(0,0,0,0.8), -1px -1px 4px rgba(255,255,255,0.03)', marginBottom: '32px', textAlign: 'center', position: 'relative', overflow: 'hidden' }} data-testid="timer-display">
                <svg style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '300px', height: '300px', opacity: 0.1 }}>
                  <circle cx="150" cy="150" r="140" fill="none" stroke="#F59E0B" strokeWidth="8" />
                </svg>
                <svg style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-90deg)', width: '300px', height: '300px' }}>
                  <circle cx="150" cy="150" r="140" fill="none" stroke="#F59E0B" strokeWidth="8" strokeDasharray={`${2 * Math.PI * 140}`} strokeDashoffset={`${2 * Math.PI * 140 * (1 - progress / 100)}`} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear' }} />
                </svg>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div className="text-6xl font-black" style={{ fontFamily: 'IBM Plex Mono, monospace', color: '#F59E0B', marginBottom: '16px', letterSpacing: '0.1em' }} data-testid="timer-value">
                    {formatTime(timeLeft)}
                  </div>
                  <div style={{ color: '#9CA3AF', fontSize: '18px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                    {mode === 'work' ? 'Focus Time' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
                <Button onClick={handlePlayPause} className="flex-1 rounded-lg font-medium" style={{ background: '#F59E0B', color: '#050505', height: '56px', fontSize: '18px', fontWeight: '700', border: '1px solid rgba(255,255,255,0.1)' }} data-testid="play-pause-button">
                  {isRunning ? <><Pause size={24} weight="duotone" style={{ marginRight: '8px' }} />Pause</> : <><Play size={24} weight="duotone" style={{ marginRight: '8px' }} />Start</>}
                </Button>
                <Button onClick={handleReset} variant="outline" className="rounded-lg font-medium" style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#F9FAFB', background: '#1A1A1A', height: '56px', width: '56px', padding: 0 }} data-testid="reset-button">
                  <ArrowsClockwise size={24} weight="duotone" />
                </Button>
              </div>

              <div style={{ background: '#121212', borderRadius: '0.75rem', padding: '24px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-around' }} data-testid="timer-stats">
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#F59E0B', marginBottom: '4px' }}>{sessionsCompleted}</div>
                  <div style={{ fontSize: '12px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Sessions</div>
                </div>
                <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.08)' }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#3B82F6', marginBottom: '4px' }}>
                    {Math.floor(sessionsCompleted * 25 / 60)}h {(sessionsCompleted * 25) % 60}m
                  </div>
                  <div style={{ fontSize: '12px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Total Focus</div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Alarms Content */}
              <div style={{ background: '#121212', borderRadius: '0.75rem', padding: '24px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '24px' }}>
                <h3 className="text-xl font-bold" style={{ fontFamily: 'Chivo, sans-serif', marginBottom: '16px', color: '#F59E0B' }}>
                  Create New Alarm
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '12px' }}>
                  <div>
                    <Label style={{ color: '#9CA3AF', fontSize: '12px', marginBottom: '4px', display: 'block' }}>Time</Label>
                    <Input
                      type="time"
                      value={newAlarmTime}
                      onChange={(e) => setNewAlarmTime(e.target.value)}
                      className="rounded-lg"
                      style={{ background: '#050505', border: '1px solid rgba(255,255,255,0.08)', color: '#F9FAFB', height: '44px' }}
                      data-testid="alarm-time-input"
                    />
                  </div>
                  <div>
                    <Label style={{ color: '#9CA3AF', fontSize: '12px', marginBottom: '4px', display: 'block' }}>Label</Label>
                    <Input
                      type="text"
                      value={newAlarmLabel}
                      onChange={(e) => setNewAlarmLabel(e.target.value)}
                      placeholder="e.g., Morning workout"
                      className="rounded-lg"
                      style={{ background: '#050505', border: '1px solid rgba(255,255,255,0.08)', color: '#F9FAFB', height: '44px' }}
                      data-testid="alarm-label-input"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <Button onClick={addAlarm} className="rounded-lg font-medium" style={{ background: '#F59E0B', color: '#050505', height: '44px', padding: '0 24px' }} data-testid="add-alarm-button">
                      <Plus size={20} weight="bold" style={{ marginRight: '8px' }} />
                      Add
                    </Button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {alarms.length === 0 ? (
                  <div style={{ background: '#121212', borderRadius: '0.75rem', padding: '48px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                    <Bell size={48} style={{ color: '#9CA3AF', margin: '0 auto 16px', opacity: 0.5 }} />
                    <p style={{ color: '#9CA3AF' }}>No alarms set. Create one above!</p>
                  </div>
                ) : (
                  alarms.map(alarm => (
                    <div
                      key={alarm.id}
                      style={{
                        background: '#121212',
                        borderRadius: '0.75rem',
                        padding: '20px 24px',
                        border: `1px solid ${alarm.enabled ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.05)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px'
                      }}
                      data-testid={`alarm-${alarm.id}`}
                    >
                      <button
                        onClick={() => toggleAlarm(alarm.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: alarm.enabled ? '#F59E0B' : '#9CA3AF'
                        }}
                        data-testid={`alarm-toggle-${alarm.id}`}
                      >
                        {alarm.enabled ? <Bell size={32} weight="duotone" /> : <BellSlash size={32} />}
                      </button>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: alarm.enabled ? '#F9FAFB' : '#9CA3AF', fontFamily: 'IBM Plex Mono, monospace' }}>
                          {alarm.time}
                        </div>
                        <div style={{ fontSize: '14px', color: '#9CA3AF' }}>
                          {alarm.label}
                        </div>
                      </div>
                      <Button
                        onClick={() => deleteAlarm(alarm.id)}
                        variant="outline"
                        className="rounded-lg"
                        style={{ border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', background: 'transparent', height: '40px', width: '40px', padding: 0 }}
                        data-testid={`alarm-delete-${alarm.id}`}
                      >
                        <Trash size={20} />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
