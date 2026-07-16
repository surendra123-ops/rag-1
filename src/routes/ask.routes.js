const express = require('express');
const { askController } = require('../controllers/ask.controller');

const router = express.Router();

router.post('/', askController);

module.exports = router;