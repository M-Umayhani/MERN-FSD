const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });

const findUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw fail(400, "Invalid user id");
  const user = await User.findById(id);
  if (!user) throw fail(404, "User not found");
  return user;
};

exports.getAll = () => User.find();
exports.getOne = findUser;

exports.getRequests = async (id) => {
  const user = await findUser(id);
  return Request.find({ user: user._id });
};

exports.remove = async (id) => {
  const user = await findUser(id);
  if (user.role === "ADMIN") throw fail(403, "ADMIN account cannot be deleted");
  const { deletedCount } = await Request.deleteMany({ user: user._id });
  await user.deleteOne();
  return deletedCount;
};
