const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/me', userController.getMe);
router.put('/me', userController.updateMe);

router.get('/', requireRole('admin'), userController.getAll);
router.get('/:id', requireRole('admin'), userController.getById);
router.post('/', requireRole('admin'), userController.create);
router.put('/:id', requireRole('admin'), userController.update);
router.delete('/:id', requireRole('admin'), userController.remove);

module.exports = router;
