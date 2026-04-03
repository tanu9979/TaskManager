import { useState, useEffect } from 'react';
import axios from 'axios';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { getAuthHeaders } from '../utils/auth';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function NoteEditor({ note, onSaved, onCancel }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content_html || '');
    }
  }, [note]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    setLoading(true);
    try {
      const payload = { title, content_html: content };

      if (note?.id) {
        await axios.put(`${API}/notes/${note.id}`, payload, {
          headers: getAuthHeaders()
        });
        toast.success('Note updated');
      } else {
        await axios.post(`${API}/notes`, payload, {
          headers: getAuthHeaders()
        });
        toast.success('Note created');
      }
      onSaved();
    } catch (error) {
      toast.error('Failed to save note');
    } finally {
      setLoading(false);
    }
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'code-block'],
      ['clean']
    ]
  };

  return (
    <div style={{ padding: '48px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <Label htmlFor="noteTitle" className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
          Title
        </Label>
        <Input
          id="noteTitle"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter note title..."
          className="rounded-none text-2xl font-bold"
          style={{ border: '1px solid hsl(var(--border))', padding: '16px', fontFamily: 'Chivo, sans-serif' }}
          data-testid="note-title-input"
        />
      </div>

      <div style={{ marginBottom: '24px' }} data-testid="note-editor">
        <Label className="text-sm font-semibold" style={{ marginBottom: '8px', display: 'block' }}>
          Content
        </Label>
        <ReactQuill
          value={content}
          onChange={setContent}
          modules={modules}
          theme="snow"
          placeholder="Start writing your note..."
        />
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <Button
          onClick={onCancel}
          variant="outline"
          className="rounded-none font-medium"
          style={{ border: '1px solid hsl(var(--foreground))' }}
          data-testid="cancel-note-button"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={loading}
          className="rounded-none font-medium"
          style={{ background: 'hsl(var(--primary))', color: 'white', padding: '12px 24px' }}
          data-testid="save-note-button"
        >
          {loading ? 'Saving...' : 'Save Note'}
        </Button>
      </div>
    </div>
  );
}
