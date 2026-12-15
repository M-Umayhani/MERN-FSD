const service = require("../service/requestServices");

const send = (res, message, data, code = 200) =>
  res.status(code).json({ success: true, message, data });

const sendList = (res, data) =>
  res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });

exports.create = async (req, res) =>
  send(res, "Request created successfully", await service.create(req.body || {}, req.user), 201);

exports.getMine = async (req, res) => sendList(res, await service.getByUser(req.user._id));

exports.getAll = async (req, res) => sendList(res, await service.getAll());

exports.getOne = async (req, res) =>
  send(res, "Request fetched successfully", await service.getOne(req.params.id, req.user));

exports.update = async (req, res) =>
  send(res, "Request updated successfully", await service.update(req.params.id, req.body || {}, req.user));

exports.cancel = async (req, res) =>
  send(res, "Request cancelled successfully", await service.cancel(req.params.id, req.user));

exports.decide = async (req, res) => {
  const request = await service.decide(req.params.id, req.body || {}, req.user);
  send(res, `Request ${request.status.toLowerCase()} successfully`, request);
};
