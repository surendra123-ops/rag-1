const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');
const { z } = require('zod');
const logger = require('../utils/logger.util');
const { getLlmConfig } = require('../config/llm');

const answerSchema = z.object({
  answer: z.string(),
  confidence: z.string(),
  sources: z.array(z.string()),
});

let chatModelClient;

function getChatModel() {
  if (chatModelClient) {
    return chatModelClient;
  }

  const { apiKey, chatModel } = getLlmConfig();

  chatModelClient = new ChatOpenAI({
    apiKey,
    model: chatModel,
    temperature: 0,
  });

  return chatModelClient;
}

async function generateStructuredAnswer({ systemPrompt, userPrompt }) {
  try {
    const structuredModel = getChatModel().withStructuredOutput(answerSchema, {
      name: 'RagAnswer',
    });

    return await structuredModel.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ]);
  } catch (error) {
    logger.error('Failed to generate structured answer', error);
    throw error;
  }
}

module.exports = {
  answerSchema,
  generateStructuredAnswer,
};