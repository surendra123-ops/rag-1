const mongoose = require('mongoose');

const RetrievedChunkSchema = new mongoose.Schema(
  {
    chunkId: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      required: true,
      trim: true,
    },
    pageNumber: {
      type: Number,
      default: null,
    },
    similarityScore: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { _id: false }
);

const QueryHistorySchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
    },
    confidence: {
      type: String,
      required: true,
      trim: true,
    },
    retrievedChunks: {
      type: [RetrievedChunkSchema],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    versionKey: false,
  }
);

QueryHistorySchema.index({ question: 1 });
QueryHistorySchema.index({ createdAt: -1 });

module.exports = mongoose.model('QueryHistory', QueryHistorySchema);