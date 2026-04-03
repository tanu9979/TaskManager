import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import NoteEditor from '../components/NoteEditor';
import { Plus, Trash, PencilSimple } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getAuthHeaders } from '../utils/auth';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Notes({ user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    try {
      const response = await axios.get(`${API}/notes`, {
        headers: getAuthHeaders()
      });
      setNotes(response.data);
    } catch (error) {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleNewNote = () => {
    setSelectedNote({ id: null, title: '', content_html: '' });
  };

  const handleSelectNote = (note) => {
    setSelectedNote(note);
  };

  const handleDeleteNote = async (noteId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this note?')) return;

    try {
      await axios.delete(`${API}/notes/${noteId}`, {
        headers: getAuthHeaders()
      });
      toast.success('Note deleted');
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
      }
      fetchNotes();
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const handleNoteSaved = () => {
    setSelectedNote(null);
    fetchNotes();
  };

  return (
    <div className="dashboard-grid">
      <Sidebar user={user} onLogout={onLogout} currentPage="notes" />
      
      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', height: '100vh' }}>
        <div style={{ borderRight: '1px solid hsl(var(--border))', background: 'white', overflowY: 'auto' }}>
          <div style={{ padding: '24px', borderBottom: '1px solid hsl(var(--border))' }}>
            <Button
              onClick={handleNewNote}
              className="w-full rounded-none font-medium"
              style={{ background: 'hsl(var(--primary))', color: 'white', padding: '12px' }}
              data-testid="create-note-button"
            >
              <Plus size={20} weight="bold" style={{ marginRight: '8px' }} />
              New Note
            </Button>
          </div>

          <div data-testid="notes-list">
            {loading ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
                Loading...
              </div>
            ) : notes.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
                No notes yet
              </div>
            ) : (
              notes.map(note => (
                <div
                  key={note.id}
                  onClick={() => handleSelectNote(note)}
                  className="note-card"
                  style={{
                    padding: '16px 24px',
                    cursor: 'pointer',
                    borderBottom: '1px solid hsl(var(--border))',
                    borderLeft: selectedNote?.id === note.id ? '4px solid hsl(var(--primary))' : 'none',
                    background: selectedNote?.id === note.id ? 'hsl(var(--accent))' : 'white'
                  }}
                  data-testid={`note-item-${note.id}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                    <h3 className="text-lg font-semibold" style={{ fontFamily: 'Chivo, sans-serif' }}>
                      {note.title || 'Untitled'}
                    </h3>
                    <button
                      onClick={(e) => handleDeleteNote(note.id, e)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--destructive))' }}
                      data-testid={`delete-note-${note.id}`}
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                  <div
                    className="text-sm"
                    style={{ color: 'hsl(var(--muted-foreground))', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    dangerouslySetInnerHTML={{ __html: note.content_html }}
                  />
                  <div className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', marginTop: '8px' }}>
                    {new Date(note.updated_at).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{ background: 'hsl(var(--accent))', overflowY: 'auto' }}>
          {selectedNote ? (
            <NoteEditor note={selectedNote} onSaved={handleNoteSaved} onCancel={() => setSelectedNote(null)} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'hsl(var(--muted-foreground))' }}>
              <div style={{ textAlign: 'center' }}>
                <PencilSimple size={64} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                <p>Select a note or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}