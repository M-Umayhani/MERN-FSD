const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });

const EDITABLE = ["loanType", "amount", "tenureMonths", "purpose"];
const NOT_OWNER = "Access denied: only the owner can edit, submit, cancel or discard this request";

// Discarded requests are hidden from every query
const visible = { isDeleted: { $ne: true } };

// Steps 3 to 5: valid id (400), exists and not discarded (404), visible to this user (404)
const findVisible = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) throw fail(400, "Invalid request id");
  const request = await Request.findOne({ _id: id, ...visible });
  if (!request) throw fail(404, "Request not found");
  // drafts are private: an ADMIN sees a draft as a missing request
  if (user.role === "ADMIN" && request.status === "DRAFT") throw fail(404, "Request not found");
  return request;
};

// Step 6 for owner-only actions
const findOwned = async (id, user) => {
  const request = await findVisible(id, user);
  if (!request.user.equals(user._id)) throw fail(403, NOT_OWNER);
  return request;
};

exports.create = ({ loanType, amount, tenureMonths, purpose }, user) =>
  // only these four come from the body; user and status are set by the server
  Request.create({ user: user._id, loanType, amount, tenureMonths, purpose });

exports.getMine = (user) =>
  Request.find({ user: user._id, ...visible }).sort({ createdAt: -1 });

exports.getAll = () =>
  Request.find({ status: { $ne: "DRAFT" }, ...visible })
    .populate("user", "name email role")
    .sort({ createdAt: -1 });

exports.getOne = async (id, user) => {
  const request = await findVisible(id, user);
  if (user.role !== "ADMIN" && !request.user.equals(user._id))
    throw fail(403, "Access denied: you can only access your own requests");
  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

exports.update = async (id, body, user) => {
  const request = await findOwned(id, user);
  if (request.status !== "DRAFT") throw fail(409, "Only DRAFT requests can be edited");

  const keys = Object.keys(body);
  if (keys.length === 0) throw fail(400, "No fields provided to update");
  if (keys.some((key) => !EDITABLE.includes(key)))
    throw fail(400, "Only loanType, amount, tenureMonths and purpose can be edited");

  keys.forEach((key) => request.set(key, body[key]));
  return request.save();
};

exports.submit = async (id, user) => {
  const request = await findOwned(id, user);
  if (request.status !== "DRAFT") throw fail(409, "Only DRAFT requests can be submitted");
  request.status = "PENDING";
  request.submittedAt = new Date();
  return request.save();
};

// Soft delete: the document stays, it is only marked
exports.discard = async (id, user) => {
  const request = await findOwned(id, user);
  if (request.status !== "DRAFT") throw fail(409, "Only DRAFT requests can be discarded");
  request.isDeleted = true;
  request.deletedAt = new Date();
  return request.save();
};

exports.cancel = async (id, user) => {
  const request = await findOwned(id, user);
  if (request.status !== "PENDING") throw fail(409, "Only PENDING requests can be cancelled");
  request.status = "CANCELLED";
  return request.save();
};

exports.decide = async (id, { status, remarks }, admin) => {
  const request = await findVisible(id, admin);
  if (request.status !== "PENDING")
    throw fail(409, "Only PENDING requests can be approved or rejected");

  if (!["APPROVED", "REJECTED"].includes(status))
    throw fail(400, "Status must be APPROVED or REJECTED");
  if (status === "REJECTED" && !String(remarks || "").trim())
    throw fail(400, "Remarks are required when rejecting a request");

  request.status = status;
  request.remarks = remarks;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  return request.save();
};
