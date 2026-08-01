const express = require('express');
const { setAvailability, getAgentAvailability, remove } = require('../controllers/availabilityController');
const { authenticateUser } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

const router = express.Router();

router.post('/', authenticateUser, requireRole('AGENT'), setAvailability);
router.get('/:agentId', getAgentAvailability);
router.delete('/:id', authenticateUser, requireRole('AGENT'), remove);

module.exports = router;
