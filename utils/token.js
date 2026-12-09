const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn, isProduction } = require('../config/env');
const { COOKIE_NAME } = require('../config/constants');

const cookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? 'none' : 'strict',
  secure: isProduction,
};

function issueToken(res, user) {
  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role, ver: user.tokenVersion || 0 },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 });
  return token;
}

function clearToken(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

module.exports = { issueToken, clearToken };
