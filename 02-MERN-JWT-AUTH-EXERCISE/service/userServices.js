const mongoose = require("mongoose");
const User = require("../model/userSchema");

const fail = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const findUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw fail(400, "Invalid user id");
  const user = await User.findById(id);
  if (!user) throw fail(404, "User not found");
  return user;
};

exports.getAll = () => User.find();
exports.getOne = findUser;

exports.update = async (id, body, currentUser) => {
  if (currentUser.role !== "ADMIN" && "role" in body)
    throw fail(403, "Only ADMIN can change a role");

  const user = await findUser(id);
  const fields = ["name", "email", "password", "age", "role"].filter((f) => f in body);
  if (fields.length === 0) throw fail(400, "No fields provided to update");

  fields.forEach((f) => user.set(f, body[f]));
  return user.save(); // runs validation and password hashing
};

exports.remove = async (id) => {
  const user = await findUser(id);
  await user.deleteOne();
};