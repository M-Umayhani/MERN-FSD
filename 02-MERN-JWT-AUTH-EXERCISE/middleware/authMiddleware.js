const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

const fail = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

exports.protect = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) throw fail(401, "Not authorized, please login");

  const { id } = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(id);
  if (!user) throw fail(401, "User no longer exists");

  req.user = user;
  next();
};

exports.authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    throw fail(403, "Access denied: ADMIN role required");
  next();
};

exports.ownProfileOrAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN" && req.user._id.toString() !== req.params.id)
    throw fail(403, "Access denied: you can only access your own profile");
  next();
};