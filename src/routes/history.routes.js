const express = require('express');
const {
  listHistoryController,
  getHistoryController,
  deleteHistoryController,
} = require('../controllers/history.controller');

const router = express.Router();

router.get('/', listHistoryController);
router.get('/:id', getHistoryController);
router.delete('/:id', deleteHistoryController);

module.exports = router;