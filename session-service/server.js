require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const sessionRoutes = require("./routes/sessionRoutes");

const app = express();
app.use(express.json());

// Connect MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Session Service DB Connected"))
  .catch((err) => console.error("Mongo Error:", err));

// FIX: mount at root
app.use("/", sessionRoutes);

app.listen(process.env.SESSION_PORT, () =>
  console.log(`Session Service running at port ${process.env.SESSION_PORT}`)
);
