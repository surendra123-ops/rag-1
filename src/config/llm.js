const { DEFAULT_RAG_TOP_K } = require('../utils/constants.util');

function parsePositiveInteger(value, fallback) {
  const parsedValue = Number.parseInt(value, 10);

  if (Number.isInteger(parsedValue) && parsedValue > 0) {
    return parsedValue;
  }

  return fallback;
}

function requireEnvValue(value, variableName) {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  throw new Error(`${variableName} is required for OpenAI configuration.`);
}

function getLlmConfig() {
  return {
    apiKey: requireEnvValue(process.env.OPENAI_API_KEY, 'OPENAI_API_KEY'),
    chatModel: requireEnvValue(process.env.OPENAI_CHAT_MODEL, 'OPENAI_CHAT_MODEL'),
    embeddingModel: requireEnvValue(process.env.OPENAI_EMBEDDING_MODEL, 'OPENAI_EMBEDDING_MODEL'),
    topK: parsePositiveInteger(process.env.RAG_TOP_K, DEFAULT_RAG_TOP_K),
  };
}

function validateLlmConfig() {
  return getLlmConfig();
}

module.exports = {
  getLlmConfig,
  validateLlmConfig,
};