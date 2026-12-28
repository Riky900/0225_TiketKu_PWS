const express = require('express');
const router = express.Router();
const pesananController = require('../controllers/pesananController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/', pesananController.getAll);
router.get('/:id', pesananController.getById);
router.post('/', pesananController.create);
router.put('/:id', pesananController.update);
router.patch('/:id/bayar', pesananController.bayar);
router.delete('/:id', pesananController.cancel);

module.exports = router;
