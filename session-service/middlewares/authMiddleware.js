const jwt = require("jsonwebtoken");

const protect = async (req, res, next) => {
  console.log("-------------------------------------------");
  console.log("AUTH MIDDLEWARE TRIGGERED");

  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      console.log("No bearer token found");
      return res.status(401).json({
        success: false,
        message: "Not authorized, token missing",
      });
    }

    console.log("Token received:", token);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Token decoded:", decoded);

    // IMPORTANT: Do NOT load User model here (microservice-safe)
    req.user = {
      _id: decoded.id,
    };

    console.log("Authenticated user id:", req.user._id);

    next();
  } catch (error) {
    console.log("AUTH ERROR:", error.message);
    return res.status(401).json({
      success: false,
      message: "Not authorized",
    });
  }
};

module.exports = { protect };
