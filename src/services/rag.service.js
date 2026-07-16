const logger = require('../utils/logger.util');
const { getLlmConfig } = require('../config/llm');
const { generateEmbedding } = require('./embedding.service');
const { searchSimilarChunks } = require('./chroma.service');
const { buildSystemPrompt } = require('../prompts/system.prompt');
const { buildUserPrompt } = require('../prompts/user.prompt');
const { generateStructuredAnswer } = require('./llm.service');
const { saveConversationHistory } = require('./history.service');
const { createHttpError } = require('../utils/http-error.util');

function formatRetrievedContext(retrievedChunks) {
  return retrievedChunks
    .map((chunk, index) => {
      const pageLabel = chunk.pageNumber === null || chunk.pageNumber === undefined ? 'N/A' : chunk.pageNumber;

      return [
        `Chunk ${index + 1}`,
        `Chunk ID: ${chunk.chunkId}`,
        `Source: ${chunk.source}`,
        `Page Number: ${pageLabel}`,
        `Similarity Score: ${chunk.similarityScore}`,
        `Text: ${chunk.text}`,
      ].join('\n');
    })
    .join('\n\n---\n\n');
}

function getUniqueSources(retrievedChunks) {
  return [...new Set(retrievedChunks.map((chunk) => chunk.source).filter(Boolean))];
}

async function runRagPipeline(question) {
  try {
    const questionEmbedding = await generateEmbedding(question);
    const { topK } = getLlmConfig();
    const retrievedChunks = await searchSimilarChunks(questionEmbedding, topK);

    if (!retrievedChunks.length) {
      throw createHttpError('No relevant chunks found for the provided question.', 404);
    }

    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt({
      question,
      context: formatRetrievedContext(retrievedChunks),
    });

    const structuredAnswer = await generateStructuredAnswer({
      systemPrompt,
      userPrompt,
    });

    const answer = structuredAnswer.answer;
    const confidence = structuredAnswer.confidence;
    const sources = structuredAnswer.sources.length > 0
      ? structuredAnswer.sources
      : getUniqueSources(retrievedChunks);

    await saveConversationHistory({
      question,
      answer,
      confidence,
      retrievedChunks,
    });

    return {
      answer,
      confidence,
      sources,
      retrievedChunks,
    };
  } catch (error) {
    logger.error('RAG pipeline failed', error);
    throw error;
  }
}

module.exports = {
  runRagPipeline,
};