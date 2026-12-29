
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = Number(err.statusCode);

  // Default to 500 for invalid status codes
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  // Map Prisma errors
  let message = err.message || "Internal server error.";

  switch (err.code) {
    case "P2002":
      statusCode = 409;
      message = "A record with this unique value already exists.";
      break;

    case "P2003":
      statusCode = 400;
      message = "Invalid related record.";
      break;

    case "P2025":
      statusCode = 404;
      message = "Record not found.";
      break;
  }

  // Display actual messages for all 4xx errors
  if (statusCode >= 400 && statusCode < 500) {
    console.warn(
      `[${statusCode}] ${req.method} ${req.path}: ${message}`
    );

    return res.status(statusCode).json({
      success: false,
      message,
      requestId: req.requestId,
    });
  }

  // Hide internal server error details
  console.error("API Critical Error:", {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    message: err.message,
    code: err.code,
    stack: err.stack,
  });

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
    requestId: req.requestId,
  });
}
