/**
 * Task Routes (all protected)
 * GET    /api/tasks         - Get all tasks for user (with optional ?status= filter)
 * POST   /api/tasks         - Create task
 * PUT    /api/tasks/:id     - Update task
 * DELETE /api/tasks/:id     - Delete task
 * GET    /api/tasks/stats   - Get task stats (total, completed, pending)
 */

const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// ─── Get Stats ────────────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const total     = await Task.countDocuments({ user: req.user._id });
    const completed = await Task.countDocuments({ user: req.user._id, status: 'completed' });
    const pending   = total - completed;

    res.json({
      success: true,
      stats: {
        total,
        completed,
        pending,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Get All Tasks ────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const filter = { user: req.user._id };

    // Optional status filter: ?status=pending or ?status=completed
    if (req.query.status && ['pending', 'completed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Create Task ──────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { title, description, deadline, status } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Task title is required.' });
  }

  try {
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      deadline,
      status: status || 'pending',
    });
    res.status(201).json({ success: true, message: 'Task created.', task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Update Task ──────────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    // Only allow user to update their own tasks
    let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Task updated.', task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Delete Task ──────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
