const express = require('express');
const healthRoutes = require('./health.routes');
const ingestRoutes = require('./ingest.routes');
const askRoutes = require('./ask.routes');
const historyRoutes = require('./history.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/ingest', ingestRoutes);
router.use('/ask', askRoutes);
router.use('/history', historyRoutes);

module.exports = router;
