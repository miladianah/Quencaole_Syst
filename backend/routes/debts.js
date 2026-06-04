const router = require('express').Router();
const c = require('../controllers/debtsController');
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.put('/:id/pay', c.markPaid);
router.put('/:id', c.update);
router.delete('/:id', c.remove);
module.exports = router;
