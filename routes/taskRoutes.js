const router = require('express').Router();
const tasks = require('../controllers/taskController');
const attachments = require('../controllers/attachmentController');
const insights = require('../controllers/insightController');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(requireAuth);

router.route('/').get(tasks.listTasks).post(tasks.createTask);
router.route('/:id').get(tasks.getTask).patch(tasks.updateTask).delete(tasks.deleteTask);

router.post('/:id/attachments', upload, attachments.addAttachment);
router
  .route('/:id/attachments/:attachmentId')
  .get(attachments.getAttachment)
  .delete(attachments.deleteAttachment);

router.post('/:id/summary', insights.summarise);
router.post('/:id/ask', insights.ask);

module.exports = router;
