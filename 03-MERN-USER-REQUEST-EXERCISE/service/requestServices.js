const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });
const EDITABLE = ["loanType", "amount", "tenureMonths", "purpose"];

const findRequest = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw fail(400, "Invalid request id");
  const request = await Request.findById(id);
  if (!request) throw fail(404, "Request not found");
  return request;
};

const checkPending = (request) => {
  if (request.status !== "PENDING")
    throw fail(409, `Request is already ${request.status} and cannot be changed`);
};

const findOwnPending = async (id, user) => {
  const request = await findRequest(id);
  if (!request.user.equals(user._id))
    throw fail(403, "Access denied: only the owner can edit or cancel this request");
  checkPending(request);
  return request;
};

exports.create = ({ loanType, amount, tenureMonths, purpose }, user) =>
  Request.create({ user: user._id, loanType, amount, tenureMonths, purpose });

exports.getByUser = (userId) => Request.find({ user: userId });

exports.getAll = () => Request.find().populate("user", "name email role");

exports.getOne = async (id, user) => {
  const request = await findRequest(id);
  if (user.role !== "ADMIN" && !request.user.equals(user._id))
    throw fail(403, "Access denied: you can only access your own requests");
  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

exports.update = async (id, body, user) => {
  const request = await findOwnPending(id, user);
  const keys = Object.keys(body);
  if (keys.length === 0) throw fail(400, "No fields provided to update");
  if (keys.some((k) => !EDITABLE.includes(k)))
    throw fail(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  keys.forEach((k) => request.set(k, body[k]));
  return request.save();
};

exports.cancel = async (id, user) => {
  const request = await findOwnPending(id, user);
  request.status = "CANCELLED";
  return request.save();
};

exports.decide = async (id, { status, remarks }, admin) => {
  const request = await findRequest(id);
  checkPending(request);
  if (!["APPROVED", "REJECTED"].includes(status))
    throw fail(400, "Status must be APPROVED or REJECTED");
  if (status === "REJECTED" && !String(remarks || "").trim())
    throw fail(400, "Remarks are required when rejecting a request");
  request.set({ status, remarks, reviewedBy: admin._id, reviewedAt: new Date() });
  return request.save();
};
