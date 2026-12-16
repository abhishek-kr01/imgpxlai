const express = require('express');
const { requireAuth } = require('../middleware/auth.middleware');
const { getBalance, listTransactions } = require('../services/credit.service');

const router = express.Router();

router.get('/balance', requireAuth, async (req, res, next) => {
  try {
    const balance = await getBalance(req.user._id);
    return res.status(200).json({
      success: true,
      message: 'Credit balance retrieved',
      data: balance,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/transactions', requireAuth, async (req, res, next) => {
  try {
    const result = await listTransactions(req.user._id, {
      page: req.query.page,
      limit: req.query.limit,
    });
    return res.status(200).json({
      success: true,
      message: 'Credit transactions retrieved',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
