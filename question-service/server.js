require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const questionRoutes = require("./routes/questionRoutes");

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
  .then(() => console.log("Question Service DB Connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

/* ===============================
   ROUTES
=============================== */
app.use("/", questionRoutes);

/* ===============================
   START SERVER (ENV SAFE)
=============================== */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Question Service running on port ${PORT}`);
});
