const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
});

exports.register = async (req, res) => {
  const user = await authService.register(req.body || {});
  res.status(201).json({ success: true, message: "User registered successfully", data: user });
};

exports.login = async (req, res) => {
  const user = await authService.login(req.body || {});
  res.cookie("token", generateToken(user._id), {
    ...cookieOptions(),
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.status(200).json({ success: true, message: "Login successful", data: user });
};

exports.logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

exports.me = (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};
