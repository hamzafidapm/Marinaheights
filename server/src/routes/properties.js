const express = require('express');
const { list, getById, create, update, remove } = require('../controllers/propertiesController');
const { authenticateUser } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

const router = express.Router();

router.get('/', list);
router.get('/:id', getById);
router.post('/', authenticateUser, requireRole('AGENT'), create);
router.put('/:id', authenticateUser, requireRole('AGENT'), update);
router.delete('/:id', authenticateUser, requireRole('AGENT'), remove);

module.exports = router;
