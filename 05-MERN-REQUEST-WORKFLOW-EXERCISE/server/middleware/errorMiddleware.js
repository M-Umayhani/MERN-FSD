module.exports = (err, req, res, next) => {
  let status = err.statusCode || err.status || 500;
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
    message = "Invalid request id";
  } else if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired, please login again";
  } else if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  } else if (status === 500) {
    console.error(err);
    message = "Internal server error";
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};
