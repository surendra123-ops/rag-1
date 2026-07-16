const mongoose = require('mongoose');
const { createValidationError } = require('../utils/http-error.util');

function parsePageValue(value) {
  if (value === undefined) {
    return 1;
  }

  const page = Number.parseInt(value, 10);

  if (!Number.isInteger(page) || page < 1) {
    throw createValidationError('page must be a positive integer.');
  }

  return page;
}

function parseLimitValue(value) {
  if (value === undefined) {
    return 10;
  }

  const limit = Number.parseInt(value, 10);

  if (!Number.isInteger(limit) || limit < 1) {
    throw createValidationError('limit must be a positive integer.');
  }

  return limit;
}

function parseSortOrderValue(value) {
  if (value === undefined) {
    return -1;
  }

  if (typeof value !== 'string') {
    throw createValidationError('sortOrder must be asc or desc.');
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === 'asc') {
    return 1;
  }

  if (normalized === 'desc') {
    return -1;
  }

  throw createValidationError('sortOrder must be asc or desc.');
}

function parseSortByValue(value) {
  if (value === undefined) {
    return 'createdAt';
  }

  if (typeof value !== 'string') {
    throw createValidationError('sortBy must be a string.');
  }

  const normalized = value.trim();
  const allowedFields = new Set(['createdAt', 'question', 'confidence']);

  if (!allowedFields.has(normalized)) {
    throw createValidationError('sortBy must be one of createdAt, question, or confidence.');
  }

  return normalized;
}

function validateHistoryListQuery(query) {
  if (!query || typeof query !== 'object') {
    throw createValidationError('Query parameters are required.');
  }

  const allowedKeys = new Set(['page', 'limit', 'search', 'sortBy', 'sortOrder']);
  const unknownKeys = Object.keys(query).filter((key) => !allowedKeys.has(key));

  if (unknownKeys.length > 0) {
    throw createValidationError(`Unsupported query parameter(s): ${unknownKeys.join(', ')}.`);
  }

  const search = query.search === undefined ? '' : query.search;

  if (typeof search !== 'string') {
    throw createValidationError('search must be a string.');
  }

  return {
    page: parsePageValue(query.page),
    limit: parseLimitValue(query.limit),
    search: search.trim(),
    sortBy: parseSortByValue(query.sortBy),
    sortOrder: parseSortOrderValue(query.sortOrder),
  };
}

function validateHistoryIdParam(params) {
  if (!params || typeof params !== 'object') {
    throw createValidationError('Route parameters are required.');
  }

  const { id } = params;

  if (!id || typeof id !== 'string') {
    throw createValidationError('Invalid history id.');
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createValidationError('Invalid history id.');
  }

  return {
    id,
  };
}

module.exports = {
  validateHistoryListQuery,
  validateHistoryIdParam,
};
