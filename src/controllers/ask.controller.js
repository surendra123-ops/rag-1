const { successResponse } = require('../utils/response.util');
const { validateAskRequest } = require('../validators/ask.validator');
const { runRagPipeline } = require('../services/rag.service');

async function askController(req, res, next) {
  try {
    const { question } = validateAskRequest(req.body);
    const result = await runRagPipeline(question);

    return res.status(200).json(
      successResponse('Answer generated successfully.', {
        answer: result.answer,
        confidence: result.confidence,
        sources: result.sources,
      })
    );
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  askController,
};