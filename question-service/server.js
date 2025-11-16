require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const questionRoutes = require("./routes/questionRoutes");

const app = express();
app.use(express.json());

// DB connect
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Question Service DB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

// FIX: mount routes correctly
app.use("/", questionRoutes);

app.listen(process.env.QUESTION_PORT, () =>
  console.log(`Question Service running on ${process.env.QUESTION_PORT}`)
);
