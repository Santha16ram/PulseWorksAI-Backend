const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { issueToken, clearToken } = require('../utils/token');
const logActivity = require('../utils/logActivity');

async function signup(req, res) {
  const { name, email, password } = req.body || {};

  if (![name, email, password].every((value) => typeof value === 'string' && value.trim())) {
    throw new ApiError(400, 'Name, email and password are required');
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new ApiError(400, 'Password must be 8-72 characters');
  }

  const user = await User.create({ name, email, password });
  const token = issueToken(res, user);
  await logActivity(user, `${user.name} joined the workspace`);

  res.status(201).json({ user: user.toPublic(), token });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    '+password +tokenVersion'
  );

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = issueToken(res, user);
  res.json({ user: user.toPublic(), token });
}

async function logout(req, res) {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  clearToken(res);
  res.json({ message: 'Logged out' });
}

function me(req, res) {
  res.json({ user: req.user.toPublic() });
}

module.exports = { signup, login, logout, me };
