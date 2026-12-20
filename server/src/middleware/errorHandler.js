export class HttpError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFoundHandler(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        message: 'Malformed JSON in request body.',
      },
    });
  }

  // Payload too large from express.json()
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: {
        message: 'Request body is too large.',
      },
    });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    const message =
      details.length > 0 ? details[0].message : 'Validation failed for one or more fields.';

    return res.status(400).json({
      error: {
        message,
        details,
      },
    });
  }

  // Mongoose cast error (invalid ObjectId or invalid Date/type cast)
  if (err.name === 'CastError') {
    const message =
      err.kind === 'ObjectId'
        ? 'Invalid application ID format.'
        : `Invalid value provided for ${err.path}.`;

    return res.status(400).json({
      error: {
        message,
      },
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    return res.status(409).json({
      error: {
        message: 'A record with the same unique value already exists.',
      },
    });
  }

  // Explicit application errors
  if (err instanceof HttpError) {
    const payload = { message: err.message };
    if (err.details) {
      payload.details = err.details;
    }
    return res.status(err.statusCode).json({ error: payload });
  }

  // Unexpected errors: log server-side, never leak internal details or stack traces
  console.error('Unhandled server error:', err.message);

  return res.status(500).json({
    error: {
      message: 'An unexpected server error occurred. Please try again later.',
    },
  });
}
