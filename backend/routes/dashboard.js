const router = require('express').Router();
const c = require('../controllers/dashboardController');
router.get('/summary', c.getSummary);
router.get('/monthly-sales', c.getMonthlySales);
router.get('/monthly-expenses', c.getMonthlyExpenses);
module.exports = router;
