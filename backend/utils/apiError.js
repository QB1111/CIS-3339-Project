class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = 'Internal server error';

  if (err instanceof ApiError) {
    status = err.statusCode;
    message = err.message;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Invalid or missing required fields';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid record ID or field value';
  } else if (err.code === 11000) {
    status = 400;
    message = 'Record already exists';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON request body';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large';
  }

  if (status >= 500) {
    console.error('Unexpected server error');
  }

  return res.status(status).json({ error: message });
}

module.exports = { ApiError, errorHandler };
