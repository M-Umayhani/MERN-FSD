const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;
const amountMsg = "Amount must be between 10,000 and 10,000,000";
const tenureMsg = "Tenure must be a whole number from 6 to 360 months";
const purposeMsg = "Purpose must be 10 to 200 characters";

const requestSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User", required: true },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: {
        values: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
        message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE",
      },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, amountMsg],
      max: [10000000, amountMsg],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, tenureMsg],
      max: [360, tenureMsg],
      validate: { validator: Number.isInteger, message: tenureMsg },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, purposeMsg],
      maxlength: [200, purposeMsg],
    },
    status: {
      type: String,
      enum: ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "DRAFT",
    },
    submittedAt: Date,
    reviewedBy: { type: ObjectId, ref: "User" },
    remarks: { type: String, trim: true, maxlength: [300, "Remarks can be at most 300 characters"] },
    reviewedAt: Date,
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("Request", requestSchema);
