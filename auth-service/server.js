require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes");

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Auth DB connected"))
  .catch(err => console.error(err));

// FIX: Remove /auth prefix here
app.use("/", authRoutes);

app.listen(process.env.AUTH_PORT, () =>
  console.log(`Auth Service running at ${process.env.AUTH_PORT}`)
);
