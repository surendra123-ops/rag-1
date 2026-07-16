const { ChromaClient } = require('chromadb');
const logger = require('../utils/logger.util');
const { CHROMA_URL, CHROMA_COLLECTION } = require('../utils/constants.util');

let chromaClient;
let collectionCache;

function getChromaClient() {
  if (chromaClient) {
    return chromaClient;
  }

  const chromaUrl = process.env.CHROMA_URL || CHROMA_URL;

  if (!chromaUrl) {
    throw new Error('CHROMA_URL is not configured');
  }

  try {
    chromaClient = new ChromaClient({
      path: chromaUrl,
    });
  } catch (error) {
    logger.error('Failed to create Chroma client', error);
    throw error;
  }

  return chromaClient;
}

async function getOrCreateCollection() {
  if (collectionCache) {
    return collectionCache;
  }

  const client = getChromaClient();
  const collectionName = process.env.CHROMA_COLLECTION || CHROMA_COLLECTION;

  if (!collectionName) {
    throw new Error('CHROMA_COLLECTION is not configured');
  }

  try {
    collectionCache = await client.getOrCreateCollection({
      name: collectionName,
    });

    logger.info(`Chroma collection ready: ${collectionName}`);

    return collectionCache;
  } catch (error) {
    logger.error('Failed to initialize Chroma collection', error);
    throw error;
  }
}

module.exports = {
  getChromaClient,
  getOrCreateCollection,
};