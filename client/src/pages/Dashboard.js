/**
 * Dashboard — Overview with task stats and recent items
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats]         = useState(null);
  const [recentTasks, setRecent]  = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          API.get('/tasks/stats'),
          API.get('/tasks?limit=5'),
        ]);
        setStats(statsRes.data.stats);
        setRecent(tasksRes.data.tasks.slice(0, 5));
      } catch (_) {
        // Errors handled by axios interceptor
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const isOverdue = (task) =>
    task.deadline && task.status === 'pending' && new Date(task.deadline) < new Date();

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Hello, {user?.name?.split(' ')[0]} 👋</h2>
        <p>Here's your study overview for today</p>
      </div>

      {/* ── Stats ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total Tasks</div>
          <div className="value accent">{stats?.total ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="label">Completed</div>
          <div className="value success">{stats?.completed ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="label">Pending</div>
          <div className="value warning">{stats?.pending ?? 0}</div>
        </div>
      </div>

      {/* ── Progress ── */}
      <div className="progress-section">
        <div className="progress-bar-wrap">
          <div className="progress-label">
            <span style={{ fontSize: 13, fontWeight: 500 }}>Overall Progress</span>
            <span>{stats?.percentage ?? 0}% complete</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${stats?.percentage ?? 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* ── Recent Tasks ── */}
      <div className="card">
        <div className="section-header">
          <h3>Recent Tasks</h3>
          <Link to="/tasks" className="btn btn-ghost btn-sm">View all →</Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No tasks yet. <Link to="/tasks">Add your first task</Link></p>
          </div>
        ) : (
          <div className="task-list">
            {recentTasks.map((task) => (
              <div key={task._id} className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}>
                <div className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}>
                  {task.status === 'completed' && '✓'}
                </div>
                <div className="task-body">
                  <div className={`task-title ${task.status === 'completed' ? 'done' : ''}`}>{task.title}</div>
                  <div className="task-meta">
                    <span className={`badge ${isOverdue(task) ? 'badge-overdue' : `badge-${task.status}`}`}>
                      {isOverdue(task) ? 'overdue' : task.status}
                    </span>
                    {task.deadline && (
                      <span className="task-deadline">
                        Due {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
