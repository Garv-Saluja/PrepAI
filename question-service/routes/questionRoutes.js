const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const {
  togglePinQuestion,
  updateQuestionNote,
  addQuestionsToSession,
} = require("../controllers/questionController");

// FIXED ROUTES
router.post("/:id/pin", protect, togglePinQuestion);
router.post("/:id/note", protect, updateQuestionNote);
router.post("/add", protect, addQuestionsToSession);

module.exports = router;
