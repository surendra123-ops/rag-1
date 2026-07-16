const { OpenAIEmbeddings } = require('@langchain/openai');
const logger = require('../utils/logger.util');
const { getLlmConfig } = require('../config/llm');

let embeddingClient;

function getEmbeddingModel() {
  if (embeddingClient) {
    return embeddingClient;
  }

  const { apiKey, embeddingModel } = getLlmConfig();

  embeddingClient = new OpenAIEmbeddings({
    apiKey,
    model: embeddingModel,
  });

  return embeddingClient;
}

async function generateEmbeddings(textChunks) {
  if (!Array.isArray(textChunks) || textChunks.length === 0) {
    return [];
  }

  try {
    const model = getEmbeddingModel();
    return await model.embedDocuments(textChunks);
  } catch (error) {
    logger.error('Failed to generate embeddings', error);
    throw error;
  }
}

async function generateEmbedding(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return [];
  }

  const embeddings = await generateEmbeddings([text]);
  return embeddings[0] || [];
}

module.exports = {
  getEmbeddingModel,
  generateEmbeddings,
  generateEmbedding,
};