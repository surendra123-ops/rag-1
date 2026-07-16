const mongoose = require('mongoose');
const logger = require('../utils/logger.util');
const { successResponse } = require('../utils/response.util');
const { MONGODB_URI, DEFAULT_DATABASE_NAME } = require('../utils/constants.util');

let connectionPromise = null;

async function connectMongoDB() {
  if (mongoose.connection.readyState === 1) {
    return successResponse('MongoDB already connected', {
      readyState: mongoose.connection.readyState,
      name: mongoose.connection.name,
    });
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const connectionString = process.env.MONGODB_URI || MONGODB_URI;

  if (!connectionString) {
    const configError = new Error('MONGODB_URI is not configured');
    logger.error(configError.message);
    throw configError;
  }

  connectionPromise = mongoose
    .connect(connectionString, {
      dbName: process.env.MONGODB_DB_NAME || DEFAULT_DATABASE_NAME,
    })
    .then((connection) => {
      logger.info(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);

      return successResponse('MongoDB connection established', {
        host: connection.connection.host,
        name: connection.connection.name,
      });
    })
    .catch((error) => {
      connectionPromise = null;
      logger.error('MongoDB connection failed', error);
      throw error;
    });

  return connectionPromise;
}

module.exports = {
  connectMongoDB,
};