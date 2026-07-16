function createHttpError(message, statusCode = 500) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function createValidationError(message) {
  return createHttpError(message, 400);
}

module.exports = {
  createHttpError,
  createValidationError,
};