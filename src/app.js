const express = require('express');
const config = require('./config');
const routes = require('./routes');
const requestLogger = require('./middleware/requestLogger.middleware');
const errorMiddleware = require('./middleware/error.middleware');
const { successResponse } = require('./utils/response.util');

const app = express();

app.disable('x-powered-by');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.get('/', (req, res) => {
  return res.status(200).json(
    successResponse(`${config.appName} is running`, {
      environment: config.nodeEnv,
      apiPrefix: config.apiPrefix,
    })
  );
});

app.use(config.apiPrefix, routes);

app.use((req, res, next) => {
  const notFoundError = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  notFoundError.statusCode = 404;
  return next(notFoundError);
});

app.use(errorMiddleware);

module.exports = app;
