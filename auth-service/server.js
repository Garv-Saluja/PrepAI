require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes");

const app = express();
app.use(express.json());

/* ===============================
   DB CONNECT (ENV SAFE)
=============================== */
if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is missing in environment");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Auth DB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

/* ===============================
   ROUTES
=============================== */
// keep this same (NO CHANGE)
app.use("/", authRoutes);

/* ===============================
   START SERVER (ENV SAFE)
=============================== */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});
