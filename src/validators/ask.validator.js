const { createValidationError } = require('../utils/http-error.util');

function validateAskRequest(body) {
  if (!body || typeof body !== 'object') {
    throw createValidationError('Request body is required.');
  }

  if (!Object.prototype.hasOwnProperty.call(body, 'question')) {
    throw createValidationError('question is required.');
  }

  if (typeof body.question !== 'string') {
    throw createValidationError('question must be a string.');
  }

  const question = body.question.trim();

  if (!question) {
    throw createValidationError('question cannot be empty.');
  }

  return {
    question,
  };
}

module.exports = {
  validateAskRequest,
};