/**
 * TasksPage — Full CRUD task management with status filtering
 */

import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

// ─── Task Modal (Create/Edit) ─────────────────────────────────────────────────
const TaskModal = ({ task, onClose, onSave }) => {
  const isEdit = Boolean(task?._id);
  const [form, setForm] = useState({
    title:       task?.title       || '',
    description: task?.description || '',
    deadline:    task?.deadline    ? task.deadline.slice(0, 10) : '',
    status:      task?.status      || 'pending',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Task title is required.'); return; }

    setSaving(true);
    try {
      let result;
      if (isEdit) {
        const { data } = await API.put(`/tasks/${task._id}`, form);
        result = data.task;
        toast.success('Task updated!');
      } else {
        const { data } = await API.post('/tasks', form);
        result = data.task;
        toast.success('Task created!');
      }
      onSave(result, isEdit);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEdit ? 'Edit Task' : 'New Task'}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input name="title" className="form-control" placeholder="e.g. Read Chapter 5" value={form.title} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" className="form-control" rows={3} placeholder="Optional details..." value={form.description} onChange={handleChange} style={{ resize: 'vertical' }} />
          </div>
          <div className="two-col">
            <div className="form-group">
              <label>Deadline</label>
              <input type="date" name="deadline" className="form-control" value={form.deadline} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select name="status" className="form-control" value={form.status} onChange={handleChange}>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Tasks Page ──────────────────────────────────────────────────────────
const TasksPage = () => {
  const [tasks,  setTasks]  = useState([]);
  const [filter, setFilter] = useState('all');    // 'all' | 'pending' | 'completed'
  const [modal,  setModal]  = useState(null);      // null | 'create' | task object
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const { data } = await API.get(`/tasks${params}`);
      setTasks(data.tasks);
    } catch (_) {
      toast.error('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Optimistic toggle for task status
  const handleToggle = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    setTasks((prev) => prev.map((t) => t._id === task._id ? { ...t, status: newStatus } : t));
    try {
      await API.put(`/tasks/${task._id}`, { status: newStatus });
      toast.success(newStatus === 'completed' ? 'Task completed! ✓' : 'Marked as pending');
    } catch (_) {
      toast.error('Failed to update task.');
      setTasks((prev) => prev.map((t) => t._id === task._id ? task : t)); // revert
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      await API.delete(`/tasks/${id}`);
      toast.success('Task deleted.');
    } catch (_) {
      toast.error('Failed to delete task.');
      fetchTasks(); // re-fetch to restore
    }
  };

  const handleSave = (savedTask, isEdit) => {
    if (isEdit) {
      setTasks((prev) => prev.map((t) => t._id === savedTask._id ? savedTask : t));
    } else {
      setTasks((prev) => [savedTask, ...prev]);
    }
  };

  const isOverdue = (task) =>
    task.deadline && task.status === 'pending' && new Date(task.deadline) < new Date();

  return (
    <div>
      <div className="page-header">
        <h2>Tasks</h2>
        <p>Create and manage your study tasks</p>
      </div>

      <div className="section-header">
        {/* Filter tabs */}
        <div className="filter-tabs">
          {['all', 'pending', 'completed'].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <button className="btn btn-primary" onClick={() => setModal('create')}>
          + New Task
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" /></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No {filter !== 'all' ? filter : ''} tasks found.</p>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <div key={task._id} className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}>
              {/* Checkbox toggle */}
              <button
                className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}
                onClick={() => handleToggle(task)}
                title="Toggle completion"
              >
                {task.status === 'completed' && '✓'}
              </button>

              <div className="task-body">
                <div className={`task-title ${task.status === 'completed' ? 'done' : ''}`}>
                  {task.title}
                </div>
                {task.description && <div className="task-desc">{task.description}</div>}
                <div className="task-meta">
                  <span className={`badge ${isOverdue(task) ? 'badge-overdue' : `badge-${task.status}`}`}>
                    {isOverdue(task) ? 'overdue' : task.status}
                  </span>
                  {task.deadline && (
                    <span className="task-deadline">
                      Due {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>

              <div className="task-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => setModal(task)} title="Edit">✎</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task._id)} title="Delete">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default TasksPage;
