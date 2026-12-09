const router = require('express').Router();
const { listActivity } = require('../controllers/activityController');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, listActivity);

module.exports = router;
