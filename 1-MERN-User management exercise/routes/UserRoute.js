const express = require("express");

const router = express.Router();

const {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
} = require("../controller/userController");

// Add user
router.post("/", addUser);

// Get all users
router.get("/", getAllUsers);

// Get a single user
router.get("/:id", getAUser);

// Update user
router.put("/:id", updateUser);

// Delete user
router.delete("/:id", deleteUser);

module.exports = router;
