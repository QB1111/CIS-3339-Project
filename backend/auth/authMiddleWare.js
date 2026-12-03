const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const authorization = req.header('Authorization') || '';
  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      error: 'Authentication required',
      message: 'Authentication required'
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (err) {
    return res.status(401).json({
      error: 'Token is not valid',
      message: 'Token is not valid'
    });
  }

  if (
    !decoded ||
    typeof decoded !== 'object' ||
    typeof decoded.name !== 'string' ||
    typeof decoded.orgId !== 'string' ||
    !/^[a-fA-F0-9]{24}$/.test(decoded.orgId)
  ) {
    return res.status(401).json({
      error: 'Invalid authentication token',
      message: 'Invalid authentication token'
    });
  }

  if (!['editor', 'viewer'].includes(decoded.role)) {
    return res.status(403).json({
      error: 'Access denied',
      message: 'Access denied'
    });
  }

  req.user = decoded;
  return next();
}

function requireRole(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      const message = allowedRoles.length === 1 &&
        allowedRoles[0] === 'editor'
        ? 'Editor permission required'
        : 'Access denied';

      return res.status(403).json({
        error: message,
        message: message
      });
    }

    return next();
  };
}

// Maintain compatibility with existing protected routes.
function authMiddleWare(req, res, next) {
  return requireAuth(req, res, () => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      return next();
    }

    return requireRole('editor')(req, res, next);
  });
}

module.exports = authMiddleWare;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;
