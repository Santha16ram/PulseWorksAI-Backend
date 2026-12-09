const Activity = require('../models/Activity');

module.exports = function logActivity(user, message, task) {
  return Activity.create({ user: user._id, message, task: task?._id });
};
