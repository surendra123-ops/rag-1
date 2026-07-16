const { successResponse } = require('../utils/response.util');
const { validateHistoryIdParam, validateHistoryListQuery } = require('../validators/history.validator');
const { getHistoryRecords, getHistoryById, deleteHistoryById } = require('../services/history.service');

async function listHistoryController(req, res, next) {
  try {
    const query = validateHistoryListQuery(req.query);
    const result = await getHistoryRecords(query);

    return res.status(200).json(
      successResponse('History fetched successfully.', {
        total: result.total,
        page: result.page,
        limit: result.limit,
        records: result.records,
      })
    );
  } catch (error) {
    return next(error);
  }
}

async function getHistoryController(req, res, next) {
  try {
    const { id } = validateHistoryIdParam(req.params);
    const record = await getHistoryById(id);

    return res.status(200).json(
      successResponse('History fetched successfully.', {
        question: record.question,
        answer: record.answer,
        confidence: record.confidence,
        retrievedChunks: record.retrievedChunks,
        createdAt: record.createdAt,
      })
    );
  } catch (error) {
    return next(error);
  }
}

async function deleteHistoryController(req, res, next) {
  try {
    const { id } = validateHistoryIdParam(req.params);
    await deleteHistoryById(id);

    return res.status(200).json(successResponse('History deleted successfully.'));
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listHistoryController,
  getHistoryController,
  deleteHistoryController,
};