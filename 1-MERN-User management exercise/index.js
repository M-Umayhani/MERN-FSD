const express = require("express");
const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");

require("dotenv").config();

const app = express();

// Middleware to read JSON data
app.use(express.json());

// Health endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        message: "Server is running"
    });
});

// User routes
app.use("/api/users", require("./routes/UserRoute"));

// Error middleware
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});