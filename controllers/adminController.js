const User = require('../models/User');

async function listUsers(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const [users, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(),
  ]);

  res.json({
    users: users.map((user) => user.toPublic()),
    page,
    total,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
}

module.exports = { listUsers };
