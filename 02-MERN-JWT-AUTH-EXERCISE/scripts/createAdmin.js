require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE } = process.env;

  if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_AGE) {
    console.error("Some admin values are missing in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);

    if (await User.findOne({ role: "ADMIN" })) {
      console.log("An ADMIN already exists");
    } else {
      await User.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        age: Number(ADMIN_AGE),
        role: "ADMIN",
      });
      console.log("Admin created successfully");
    }
  } catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
  }

  await mongoose.disconnect();
};

createAdmin();