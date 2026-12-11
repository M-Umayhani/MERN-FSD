const mongoose = require("mongoose");

// Define user schema
const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    age: {
        type: Number,
        required: true
    }

}, { timestamps: true });

// Create model
const User = mongoose.model("User", userSchema);

module.exports = User;