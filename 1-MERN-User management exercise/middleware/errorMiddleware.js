const errorMiddleware = (err, req, res, next) => {

    console.log(err.message);

    // Duplicate email
    if (err.code === 11000) {
        return res.status(400).json({
            message: "Email already exists"
        });
    }

    // Invalid MongoDB ID
    if (err.name === "CastError") {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    // Validation error
    if (err.name === "ValidationError") {
        return res.status(400).json({
            message: err.message
        });
    }

    res.status(500).json({
        message: err.message || "Internal Server Error"
    });
};

module.exports = errorMiddleware;