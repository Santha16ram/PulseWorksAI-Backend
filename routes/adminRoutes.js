const router = require('express').Router();
const { listUsers } = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('admin'));
router.get('/users', listUsers);

module.exports = router;
