const router = require('express').Router();
const c = require('../controllers/productsController');
router.get('/', c.getAll);
router.get('/low-stock', c.getLowStock);
router.post('/', c.create);
router.put('/:id', c.update);
router.delete('/:id', c.remove);
module.exports = router;
