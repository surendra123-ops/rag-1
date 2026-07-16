const logger = require('../utils/logger.util');
const { getOrCreateCollection } = require('../config/chroma');

function calculateSimilarityScore(distance) {
  if (typeof distance !== 'number' || Number.isNaN(distance)) {
    return 0;
  }

  return Number((1 / (1 + distance)).toFixed(4));
}

function normalizePageNumber(pageNumber) {
  if (pageNumber === null || pageNumber === undefined || pageNumber === '') {
    return null;
  }

  const parsedPageNumber = Number(pageNumber);
  return Number.isFinite(parsedPageNumber) ? parsedPageNumber : null;
}

async function getCollection() {
  return getOrCreateCollection();
}

async function replaceDocumentChunks(documentId, records) {
  const collection = await getCollection();

  try {
    await collection.delete({
      where: {
        documentId,
      },
    });
  } catch (error) {
    if (!String(error.message || '').toLowerCase().includes('not found')) {
      logger.error(`Failed to clear existing vectors for document ${documentId}`, error);
      throw error;
    }
  }

  if (records.length === 0) {
    return 0;
  }

  await collection.upsert({
    ids: records.map((record) => record.id),
    embeddings: records.map((record) => record.embedding),
    metadatas: records.map((record) => record.metadata),
    documents: records.map((record) => record.pageContent),
  });

  return records.length;
}

async function searchSimilarChunks(queryEmbedding, topK) {
  const collection = await getCollection();

  try {
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: topK,
      include: ['documents', 'metadatas', 'distances'],
    });

    const ids = results.ids && results.ids[0] ? results.ids[0] : [];
    const documents = results.documents && results.documents[0] ? results.documents[0] : [];
    const metadatas = results.metadatas && results.metadatas[0] ? results.metadatas[0] : [];
    const distances = results.distances && results.distances[0] ? results.distances[0] : [];

    return ids.map((id, index) => {
      const metadata = metadatas[index] || {};
      const distance = distances[index];

      return {
        chunkId: id,
        text: documents[index] || '',
        source: metadata.fileName || metadata.source || '',
        pageNumber: normalizePageNumber(metadata.pageNumber),
        similarityScore: calculateSimilarityScore(distance),
      };
    });
  } catch (error) {
    logger.error('Failed to search similar chunks in ChromaDB', error);
    throw error;
  }
}

module.exports = {
  getCollection,
  replaceDocumentChunks,
  searchSimilarChunks,
};