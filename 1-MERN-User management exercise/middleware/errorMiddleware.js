const errorMiddleware = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;
  let errors;

  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.code === 11000) {
    status = 409;
    message = "Email already exists";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid user id";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON in request body";
  } else if (status === 500) {
    console.error(err);
    message = "Internal server error";
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = errorMiddleware;