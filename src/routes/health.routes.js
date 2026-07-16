const express = require('express');
const { successResponse } = require('../utils/response.util');
const { APP_NAME } = require('../utils/constants.util');

const router = express.Router();

router.get('/', (req, res) => {
  return res.status(200).json(
    successResponse('API is healthy', {
      application: process.env.APP_NAME || APP_NAME,
      timestamp: new Date().toISOString(),
    })
  );
});

module.exports = router;
