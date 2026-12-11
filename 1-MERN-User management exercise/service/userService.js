const User = require("../model/UserSchema");

// Add a user
const addUser = async (userData) => {
    return await User.create(userData);
};

// Get all users
const getAllUsers = async () => {
    return await User.find();
};

// Get one user
const getAUser = async (id) => {
    return await User.findById(id);
};

// Update user
const updateUser = async (id, userData) => {
    return await User.findByIdAndUpdate(
        id,
        userData,
        { new: true, runValidators: true }
    );
};

// Delete user
const deleteUser = async (id) => {
    return await User.findByIdAndDelete(id);
};

module.exports = {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
};