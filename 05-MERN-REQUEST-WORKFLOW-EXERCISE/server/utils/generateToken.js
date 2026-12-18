const jwt = require("jsonwebtoken");

// The token holds only the user id
module.exports = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
