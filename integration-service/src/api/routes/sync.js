const express = require('express');
const router = express.Router();
const { syncAll } = require('../../sync/syncService');

router.post('/sync', async (req, res) => {
  try {
    const result = await syncAll();
    res.json(result);
  } catch (error) {
    console.error(`[sync] Error during manual sync: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
