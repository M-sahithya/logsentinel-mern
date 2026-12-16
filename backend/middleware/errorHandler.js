function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    error.statusCode ||
    (error.type === "entity.too.large" ? 413 : null) ||
    (error.type === "entity.parse.failed" ? 400 : null) ||
    500;
  const message =
    statusCode === 500 ? "Internal server error" : error.message;

  if (statusCode === 500) {
    console.error(error);
  }

  res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
