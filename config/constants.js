const path = require('path');

module.exports = {
  ROLES: ['member', 'admin'],
  STATUSES: ['todo', 'doing', 'done'],
  PRIORITIES: ['low', 'medium', 'high', 'urgent'],
  STATUS_LABELS: { todo: 'To do', doing: 'Doing', done: 'Done' },
  ALLOWED_MIME_TYPES: ['image/png', 'image/jpeg'],
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  UPLOAD_DIR: path.join(__dirname, '..', 'uploads'),
  COOKIE_NAME: 'pw_token',
};
