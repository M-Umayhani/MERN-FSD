const mongoose = require("mongoose");
const User = require("../model/UserSchema");

const fail = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const ALLOWED = ["name", "email", "password", "age", "role"];

const pickAllowed = (body) =>
  Object.fromEntries(Object.entries(body).filter(([key]) => ALLOWED.includes(key)));

// Invalid id format gives 400, a valid id that does not exist gives 404
const findUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw fail(400, "Invalid user id");
  const user = await User.findById(id);
  if (!user) throw fail(404, "User not found");
  return user;
};

const addUser = (body) => User.create(pickAllowed(body));

const getAllUsers = () => User.find();

const getAUser = (id) => findUser(id);

// Load the document, change only the fields sent, then save()
// so every validator and the password hashing run.
const updateUser = async (id, body) => {
  const user = await findUser(id);
  const changes = pickAllowed(body);
  if (Object.keys(changes).length === 0) throw fail(400, "No fields provided to update");

  user.set(changes);
  return user.save();
};

const deleteUser = async (id) => {
  const user = await findUser(id);
  await user.deleteOne();
};

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };