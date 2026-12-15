const userService = require("../service/userServices");

exports.getAll = async (req, res) => {
  const users = await userService.getAll();
  res.json({ success: true, message: "Users fetched successfully", count: users.length, data: users });
};

exports.getOne = async (req, res) => {
  const user = await userService.getOne(req.params.id);
  res.json({ success: true, message: "User fetched successfully", data: user });
};

exports.getRequests = async (req, res) => {
  const data = await userService.getRequests(req.params.id);
  res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });
};

exports.remove = async (req, res) => {
  const deletedRequests = await userService.remove(req.params.id);
  res.json({ success: true, message: "User and their requests deleted successfully", deletedRequests });
};
