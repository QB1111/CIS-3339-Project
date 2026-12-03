const jwt = require('jsonwebtoken');
const { ApiError } = require('../utils/apiError');

function requireAuth(req, res, next) {
  const authorization = req.header('Authorization') || '';
  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return next(new ApiError(401, 'Authentication required'));
  }

  let decoded;

  try {
    decoded = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (error) {
    return next(new ApiError(401, 'Token is not valid'));
  }

  if (
    !decoded ||
    typeof decoded !== 'object' ||
    typeof decoded.name !== 'string' ||
    typeof decoded.orgId !== 'string' ||
    !/^[a-fA-F0-9]{24}$/.test(decoded.orgId)
  ) {
    return next(new ApiError(401, 'Invalid authentication token'));
  }

  if (!['editor', 'viewer'].includes(decoded.role)) {
    return next(new ApiError(403, 'Access denied'));
  }

  req.user = decoded;

  return next();
}

function requireRole(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      const message =
        allowedRoles.length === 1 &&
        allowedRoles[0] === 'editor'
          ? 'Editor permission required'
          : 'Access denied';

      return next(new ApiError(403, message));
    }

    return next();
  };
}

// Compatibility with existing protected routes.
function authMiddleWare(req, res, next) {
  return requireAuth(req, res, (error) => {
    if (error) {
      return next(error);
    }

    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      return next();
    }

    return requireRole('editor')(req, res, next);
  });
}

module.exports = authMiddleWare;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;
