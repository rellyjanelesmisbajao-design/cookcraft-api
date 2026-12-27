function invalidJsonHandler(err, req, res, next) {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "The request body is not valid JSON.",
    });
  }
  return next(err);
}

function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  if (process.env.NODE_ENV !== "test") {
    console.error("Unhandled server error:", err);
  }
  return res.status(500).json({
    success: false,
    message: "Something went wrong on the server. Please try again later.",
  });
}

module.exports = {
  invalidJsonHandler,
  notFoundHandler,
  globalErrorHandler,
};
