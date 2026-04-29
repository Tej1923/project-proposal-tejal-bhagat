/**
 * Resource Routes (all protected)
 * GET    /api/resources      - Get all resources for user
 * POST   /api/resources      - Create resource (link or file upload)
 * DELETE /api/resources/:id  - Delete resource
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resource = require('../models/Resource');
const { protect } = require('../middleware/auth');

// ─── Multer Setup ─────────────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    // Prefix with timestamp to avoid name collisions
    const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Allow common document/media types
    const allowed = /pdf|doc|docx|txt|png|jpg|jpeg|gif|mp4|zip/;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    if (allowed.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed.'));
    }
  },
});

// All routes are protected
router.use(protect);

// ─── Get All Resources ────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, resources });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Create Resource ──────────────────────────────────────────────────────────
router.post('/', upload.single('file'), async (req, res) => {
  const { title, link } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Resource title is required.' });
  }

  // Must have either a link or an uploaded file
  if (!link && !req.file) {
    return res.status(400).json({ success: false, message: 'Provide a URL link or upload a file.' });
  }

  try {
    const resourceData = {
      user: req.user._id,
      title,
    };

    if (req.file) {
      resourceData.type = 'file';
      resourceData.fileName = req.file.filename;
      resourceData.link = `/uploads/${req.file.filename}`;
    } else {
      resourceData.type = 'link';
      resourceData.link = link;
    }

    const resource = await Resource.create(resourceData);
    res.status(201).json({ success: true, message: 'Resource added.', resource });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Delete Resource ──────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const resource = await Resource.findOne({ _id: req.params.id, user: req.user._id });
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    // If it's an uploaded file, remove it from disk
    if (resource.type === 'file' && resource.fileName) {
      const filePath = path.join(uploadDir, resource.fileName);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await resource.deleteOne();
    res.json({ success: true, message: 'Resource deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
