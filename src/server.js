const app = require('./app');
const config = require('./config');
const { connectMongoDB } = require('./config/database');
const { getOrCreateCollection } = require('./config/chroma');
const { validateLlmConfig } = require('./config/llm');
const logger = require('./utils/logger.util');

async function startServer() {
  try {
    await connectMongoDB();
    await getOrCreateCollection();
    validateLlmConfig();

    const server = app.listen(config.port, () => {
      logger.info(`${config.appName} started on port ${config.port}`);
    });

    server.on('error', (error) => {
      logger.error('Server failed to start', error);
      process.exit(1);
    });

    return server;
  } catch (error) {
    logger.error('Application initialization failed', error);
    process.exit(1);
  }
}

startServer();

module.exports = {
  startServer,
};
