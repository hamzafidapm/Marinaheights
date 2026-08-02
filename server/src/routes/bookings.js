const express = require('express');
const { create, listMine, listForAgent } = require('../controllers/bookingsController');
const { authenticateUser } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

const router = express.Router();

router.post('/', authenticateUser, requireRole('CUSTOMER'), create);
router.get('/my', authenticateUser, listMine);
router.get('/agent', authenticateUser, requireRole('AGENT'), listForAgent);

module.exports = router;
