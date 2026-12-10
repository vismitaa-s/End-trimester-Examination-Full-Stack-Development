const mongoose = require('mongoose');

const ruleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['error', 'warning'],
      default: 'error',
    },
  },
  { _id: true }
);

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Community name is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]{3,24}$/, 'Community name must be 3-24 lowercase letters, numbers, or underscores'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    rules: [ruleSchema],
    settings: {
      flairRequired: { type: Boolean, default: false },
      flairs: { type: [String], default: [] },
      minTitleLength: { type: Number, default: 5, min: 1 },
      bannedKeywords: { type: [String], default: [] },
      allowLinks: { type: Boolean, default: true },
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('Community', communitySchema);
