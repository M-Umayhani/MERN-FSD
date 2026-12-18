require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});

app.use("/api/users", require("./routes/UserRoute"));

// Unknown routes get a JSON 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// The error middleware goes after all routes
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});