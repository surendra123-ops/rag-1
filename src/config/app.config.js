const { APP_NAME, API_PREFIX, DEFAULT_PORT, DEFAULT_LOG_LEVEL } = require('../utils/constants.util');

module.exports = {
  appName: process.env.APP_NAME || APP_NAME,
  apiPrefix: process.env.API_PREFIX || API_PREFIX,
  port: Number(process.env.PORT) || DEFAULT_PORT,
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || DEFAULT_LOG_LEVEL,
};
