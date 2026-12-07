const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');

/** Requires a valid "Authorization: Bearer <token>" header and sets req.user.id. */
module.exports = function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Please log in to continue.'));
  }
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.userId };
    return next();
  } catch (err) {
    return next(new AppError(401, 'Your session has expired. Please log in again.'));
  }
};
