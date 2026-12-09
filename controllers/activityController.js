const Activity = require('../models/Activity');

async function listActivity(req, res) {
  const activity = await Activity.find()
    .sort({ createdAt: -1 })
    .limit(20)
    .select('message task createdAt');
  res.json({ activity });
}

module.exports = { listActivity };
