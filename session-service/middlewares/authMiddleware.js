const jwt = require("jsonwebtoken");

const protect = async (req, res, next) => {
  console.log("\n-------------------------------------------");
  console.log("🛡 PROTECT MIDDLEWARE TRIGGERED");

  try {
    let token = req.headers.authorization;

    console.log("Headers Received:", req.headers);

    if (!token || !token.startsWith("Bearer ")) {
      console.log(" No bearer token found");
      return res.status(401).json({ message: "No token provided" });
    }

    token = token.split(" ")[1];
    console.log(" Extracted Token:", token);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("Token Decoded:", decoded);

    req.user = { _id: decoded.id };

    console.log(" req.user set to:", req.user);

    next();
  } catch (err) {
    console.log("Token verification failed:", err.message);
    return res.status(401).json({
      message: "Token verification failed",
      error: err.message,
    });
  }
};

module.exports = { protect };
