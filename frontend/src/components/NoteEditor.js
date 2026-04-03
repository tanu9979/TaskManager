import { useState, useEffect } from 'react';
import axios from 'axios';
import { Editor } from 'react-draft-wysiwyg';
import { EditorState, ContentState, convertToRaw } from 'draft-js';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function NoteEditor({ note, onSaved, onCancel }) {
  const [title, setTitle] = useState('');
  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      if (note.content_html) {
        try {
          const contentBlock = htmlToDraft(note.content_html);
          if (contentBlock) {
            const contentState = ContentState.createFromBlockArray(contentBlock.contentBlocks);
            setEditorState(EditorState.createWithContent(contentState));
          }
        } catch (e) {
          setEditorState(EditorState.createEmpty());
        }
      } else {
        setEditorState(EditorState.createEmpty());
      }
    }
  }, [note]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const contentHtml = draftToHtml(convertToRaw(editorState.getCurrentContent()));
      const payload = { title, content_html: contentHtml };

      if (note?.id) {
        await axios.put(`${API}/notes/${note.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Note updated');
      } else {
        await axios.post(`${API}/notes`, payload, {
          headers: { Authorization: `Bearer ${token}` }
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

  const toolbar = {
    options: ['inline', 'blockType', 'list', 'textAlign', 'link', 'history'],
    inline: {
      options: ['bold', 'italic', 'underline', 'strikethrough']
    },
    blockType: {
      options: ['Normal', 'H1', 'H2', 'H3', 'Blockquote', 'Code']
    },
    list: {
      options: ['unordered', 'ordered']
    }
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
        <div style={{ border: '1px solid hsl(var(--border))', minHeight: '400px' }}>
          <Editor
            editorState={editorState}
            onEditorStateChange={setEditorState}
            toolbar={toolbar}
            placeholder="Start writing your note..."
            editorStyle={{ padding: '16px', minHeight: '350px', fontFamily: 'IBM Plex Sans, sans-serif' }}
          />
        </div>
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
