const { errorResponse } = require('../utils/response.util');
const logger = require('../utils/logger.util');

function errorMiddleware(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';

  logger.error(`${req.method} ${req.originalUrl} failed with status ${statusCode}`, {
    error: err.message,
  });

  const errorDetails = process.env.NODE_ENV === 'production' && statusCode === 500
    ? {}
    : {
        name: err.name,
        stack: err.stack,
      };

  return res.status(statusCode).json(errorResponse(message, errorDetails));
}

module.exports = errorMiddleware;
