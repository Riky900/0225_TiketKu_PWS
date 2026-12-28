const express = require('express');
const router = express.Router();
const ruteController = require('../controllers/ruteController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/', ruteController.getAll);
router.get('/:id', ruteController.getById);
router.post('/', requireRole('admin'), ruteController.create);
router.put('/:id', requireRole('admin'), ruteController.update);
router.delete('/:id', requireRole('admin'), ruteController.remove);

module.exports = router;
