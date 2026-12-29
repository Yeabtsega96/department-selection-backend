
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = Number(err.statusCode);
  let message = err.message || "Internal Server Error";

  // Default: unexpected errors are internal errors
  let isOperationalError = err.isOperational === true;
  // Validate status code
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  // Prisma error mapping
  switch (err.code) {
    case "P2002":
      statusCode = 409;
      message = "A record with this value already exists.";
      isOperationalError = true;
      break;

    case "P2003":
      statusCode = 400;
      message = "Invalid related record.";
      isOperationalError = true;
      break;

    case "P2025":
      statusCode = 404;
      message = "Record not found.";
      isOperationalError = true;
      break;
  }

  // Log errors
  if (isOperationalError && statusCode < 500) {
    console.warn(
      `[${statusCode}] ${req.method} ${req.path}: ${message}`
    );
  } else {
    statusCode = 500;

    console.error("API Critical Error:", {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      message: err.message,
      code: err.code,
      stack: err.stack,
    });

    message = "Internal server error.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    requestId: req.requestId,
  });
}
