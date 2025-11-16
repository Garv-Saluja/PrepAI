const jwt = require("jsonwebtoken");

const protect = async (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (token && token.startsWith("Bearer")) {
      token = token.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Microservice does NOT fetch User from database
      // Only takes the decoded payload
      req.user = decoded;

      return next();
    }

    res.status(401).json({ message: "Not authorized, no token" });
  } catch (error) {
    res.status(401).json({ message: "Token Failed", error: error.message });
  }
};

module.exports = { protect };
