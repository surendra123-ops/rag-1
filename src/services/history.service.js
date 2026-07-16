const QueryHistory = require('../models/QueryHistory');
const logger = require('../utils/logger.util');
const { createHttpError } = require('../utils/http-error.util');

function normalizeRetrievedChunks(retrievedChunks) {
  if (!Array.isArray(retrievedChunks)) {
    return [];
  }

  return retrievedChunks.map((chunk) => ({
    chunkId: chunk.chunkId,
    text: chunk.text,
    source: chunk.source,
    pageNumber: chunk.pageNumber ?? null,
    similarityScore: chunk.similarityScore ?? 0,
  }));
}

function mapHistoryRecord(record) {
  return {
    id: record._id,
    question: record.question,
    answer: record.answer,
    confidence: record.confidence,
    retrievedChunks: record.retrievedChunks,
    createdAt: record.createdAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSearchFilter(search) {
  if (!search) {
    return {};
  }

  return {
    question: {
      $regex: escapeRegex(search),
      $options: 'i',
    },
  };
}

function buildHistoryListOptions({ page, limit, search, sortBy, sortOrder }) {
  return {
    filter: buildSearchFilter(search),
    sort: {
      [sortBy]: sortOrder,
    },
    skip: (page - 1) * limit,
    limit,
  };
}

async function saveConversationHistory({ question, answer, confidence, retrievedChunks }) {
  try {
    return await QueryHistory.create({
      question,
      answer,
      confidence,
      retrievedChunks: normalizeRetrievedChunks(retrievedChunks),
    });
  } catch (error) {
    logger.error('Failed to save conversation history', error);
    throw error;
  }
}

async function getHistoryRecords({ page, limit, search, sortBy, sortOrder }) {
  const { filter, sort, skip } = buildHistoryListOptions({
    page,
    limit,
    search,
    sortBy,
    sortOrder,
  });

  try {
    const [total, records] = await Promise.all([
      QueryHistory.countDocuments(filter),
      QueryHistory.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    return {
      total,
      page,
      limit,
      records: records.map(mapHistoryRecord),
    };
  } catch (error) {
    logger.error('Failed to fetch history records', error);
    throw error;
  }
}

async function getHistoryById(historyId) {
  try {
    const record = await QueryHistory.findById(historyId).lean();

    if (!record) {
      throw createHttpError('History record not found.', 404);
    }

    return mapHistoryRecord(record);
  } catch (error) {
    if (error?.name === 'CastError') {
      throw createHttpError('Invalid history id.', 400);
    }

    if (error.statusCode) {
      throw error;
    }

    logger.error(`Failed to fetch history record ${historyId}`, error);
    throw error;
  }
}

async function deleteHistoryById(historyId) {
  try {
    const deletedRecord = await QueryHistory.findByIdAndDelete(historyId).lean();

    if (!deletedRecord) {
      throw createHttpError('History record not found.', 404);
    }

    return {
      id: deletedRecord._id,
    };
  } catch (error) {
    if (error?.name === 'CastError') {
      throw createHttpError('Invalid history id.', 400);
    }

    if (error.statusCode) {
      throw error;
    }

    logger.error(`Failed to delete history record ${historyId}`, error);
    throw error;
  }
}

module.exports = {
  saveConversationHistory,
  getHistoryRecords,
  getHistoryById,
  deleteHistoryById,
};
