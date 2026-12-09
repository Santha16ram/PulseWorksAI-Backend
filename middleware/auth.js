const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { jwtSecret } = require('../config/env');
const { COOKIE_NAME } = require('../config/constants');

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies[COOKIE_NAME];

  if (!token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user || user.tokenVersion !== payload.ver) {
    throw new ApiError(401, 'Session expired, please log in again');
  }

  req.user = user;
  req.auth = payload;
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.auth.role !== role || req.user.role !== role) {
      throw new ApiError(403, 'You do not have access to this resource');
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
