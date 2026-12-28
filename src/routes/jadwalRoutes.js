const express = require('express');
const router = express.Router();
const jadwalController = require('../controllers/jadwalController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/search', jadwalController.search);
router.get('/', jadwalController.getAll);
router.get('/:id', jadwalController.getById);
router.post('/', requireRole('admin'), jadwalController.create);
router.put('/:id', requireRole('admin'), jadwalController.update);
router.delete('/:id', requireRole('admin'), jadwalController.remove);

module.exports = router;
