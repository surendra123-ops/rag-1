const { successResponse } = require('../utils/response.util');
const { ingestDocuments } = require('../services/ingestion.service');

async function ingestController(req, res, next) {
  try {
    const result = await ingestDocuments();

    return res.status(200).json(
      successResponse(result.message, {
        documentsProcessed: result.documentsProcessed,
        chunksCreated: result.chunksCreated,
        vectorsStored: result.vectorsStored,
      })
    );
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  ingestController,
};