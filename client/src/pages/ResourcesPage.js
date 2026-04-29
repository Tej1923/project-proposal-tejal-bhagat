/**
 * ResourcesPage — Add, view, and delete learning resources
 */

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

// ─── Add Resource Modal ───────────────────────────────────────────────────────
const AddResourceModal = ({ onClose, onAdd }) => {
  const [form, setForm]     = useState({ title: '', link: '' });
  const [file, setFile]     = useState(null);
  const [mode, setMode]     = useState('link'); // 'link' | 'file'
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required.'); return; }

    if (mode === 'link' && !form.link.trim()) { toast.error('Please provide a URL.'); return; }
    if (mode === 'file' && !file) { toast.error('Please select a file.'); return; }

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append('title', form.title);

      if (mode === 'link') {
        payload.append('link', form.link);
      } else {
        payload.append('file', file);
      }

      const { data } = await API.post('/resources', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Resource added!');
      onAdd(data.resource);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add resource.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Resource</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input name="title" className="form-control" placeholder="e.g. Lecture Notes — Week 3" value={form.title} onChange={handleChange} />
          </div>

          {/* Mode toggle */}
          <div className="filter-tabs" style={{ marginBottom: 14 }}>
            <button type="button" className={`filter-tab ${mode === 'link' ? 'active' : ''}`} onClick={() => setMode('link')}>🔗 URL Link</button>
            <button type="button" className={`filter-tab ${mode === 'file' ? 'active' : ''}`} onClick={() => setMode('file')}>📁 Upload File</button>
          </div>

          {mode === 'link' ? (
            <div className="form-group">
              <label>URL</label>
              <input
                type="url"
                name="link"
                className="form-control"
                placeholder="https://example.com/notes"
                value={form.link}
                onChange={handleChange}
              />
            </div>
          ) : (
            <div className="form-group">
              <label>File (max 10MB)</label>
              <input
                type="file"
                className="form-control"
                onChange={(e) => setFile(e.target.files[0])}
                style={{ padding: '6px 12px' }}
              />
              {file && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{file.name}</p>}
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Add Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Resources Page ──────────────────────────────────────────────────────
const ResourcesPage = () => {
  const [resources, setResources] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await API.get('/resources');
        setResources(data.resources);
      } catch (_) {
        toast.error('Failed to load resources.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = (resource) => {
    setResources((prev) => [resource, ...prev]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    setResources((prev) => prev.filter((r) => r._id !== id));
    try {
      await API.delete(`/resources/${id}`);
      toast.success('Resource deleted.');
    } catch (_) {
      toast.error('Failed to delete resource.');
    }
  };

  // Pick an emoji icon based on resource type or link domain
  const getIcon = (resource) => {
    if (resource.type === 'file') return '📄';
    const url = resource.link || '';
    if (url.includes('youtube')) return '▶️';
    if (url.includes('github'))  return '🐙';
    if (url.includes('docs.google') || url.includes('drive.google')) return '📋';
    if (url.includes('notion'))  return '📝';
    return '🔗';
  };

  return (
    <div>
      <div className="page-header">
        <h2>Resources</h2>
        <p>Save links and files for your studies</p>
      </div>

      <div className="section-header">
        <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          {resources.length} resource{resources.length !== 1 ? 's' : ''} saved
        </p>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Add Resource
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" /></div>
      ) : resources.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <p>No resources yet. Add your first one!</p>
        </div>
      ) : (
        <div className="resource-list">
          {resources.map((resource) => (
            <div key={resource._id} className="resource-item">
              <div className="resource-icon">{getIcon(resource)}</div>

              <div className="resource-body">
                <div className="resource-title">{resource.title}</div>
                <div className="resource-link">
                  {resource.type === 'file' ? resource.fileName : resource.link}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                {/* Open/download link */}
                <a
                  href={resource.type === 'file'
                    ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${resource.link}`
                    : resource.link
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                  title="Open"
                >
                  ↗
                </a>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(resource._id)} title="Delete">
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <AddResourceModal
          onClose={() => setShowModal(false)}
          onAdd={handleAdd}
        />
      )}
    </div>
  );
};

export default ResourcesPage;
