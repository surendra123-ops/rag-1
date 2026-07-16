const { DEFAULT_LOG_LEVEL } = require('./constants.util');

function getTimestamp() {
  return new Date().toISOString();
}

function writeLog(level, message, meta) {
  const currentLevel = process.env.LOG_LEVEL || DEFAULT_LOG_LEVEL;
  const prefix = `[${getTimestamp()}] [${level}]`;

  if (meta && currentLevel === 'debug') {
    console.log(`${prefix} ${message}`, meta);
    return;
  }

  if (meta && level === 'ERROR') {
    console.error(`${prefix} ${message}`, meta);
    return;
  }

  if (level === 'ERROR') {
    console.error(`${prefix} ${message}`);
    return;
  }

  console.log(`${prefix} ${message}`);
}

function info(message, meta) {
  writeLog('INFO', message, meta);
}

function warn(message, meta) {
  writeLog('WARN', message, meta);
}

function error(message, meta) {
  writeLog('ERROR', message, meta);
}

function debug(message, meta) {
  writeLog('DEBUG', message, meta);
}

module.exports = {
  info,
  warn,
  error,
  debug,
};
