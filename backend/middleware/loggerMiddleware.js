export function requestLogger(req, _res, next) {
  const start = new Date().toISOString();
  console.log(`[${start}] ${req.method} ${req.originalUrl}`);
  next();
}
