export function notFoundHandler(req, res, _next) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  console.error(`[ERROR] ${status}: ${err.message}`);
  res.status(status).json({
    error: err.message || "Internal server error"
  });
}
