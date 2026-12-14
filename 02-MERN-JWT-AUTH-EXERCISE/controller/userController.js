const userService = require("../service/userServices");

exports.getAll = async (req, res) => {
  const users = await userService.getAll();
  res.json({ success: true, message: "Users fetched successfully", count: users.length, data: users });
};

exports.getOne = async (req, res) => {
  const user = await userService.getOne(req.params.id);
  res.json({ success: true, message: "User fetched successfully", data: user });
};

exports.update = async (req, res) => {
  const user = await userService.update(req.params.id, req.body || {}, req.user);
  res.json({ success: true, message: "User updated successfully", data: user });
};

exports.remove = async (req, res) => {
  await userService.remove(req.params.id);
  res.json({ success: true, message: "User deleted successfully" });
};