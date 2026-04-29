/**
 * Resource Schema
 * Represents a learning resource (link or uploaded file) linked to a user
 */

const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    // Either a URL link or a file upload path
    link: {
      type: String,
      trim: true,
    },
    // Stored filename for uploaded files
    fileName: {
      type: String,
    },
    // 'link' or 'file'
    type: {
      type: String,
      enum: ['link', 'file'],
      default: 'link',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', ResourceSchema);
