const bcrypt = require("bcryptjs");
const User = require("../model/userSchema");

const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });

// role is never taken from the body: the schema default (USER) applies
exports.register = ({ name, email, password, age }) =>
  User.create({ name, email, password, age });

exports.login = async ({ email, password }) => {
  if (!email || !password) throw fail(400, "Email and password are required");

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
  if (!user) throw fail(404, "User not found with this email");

  const match = await bcrypt.compare(String(password), user.password);
  if (!match) throw fail(401, "Incorrect password");

  return user;
};
