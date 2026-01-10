const express = require("express");
const router = express.Router();

const {
  createSession,
  getSessionById,
  getMySessions,
  deleteSession,

} = require("../controllers/sessionController");

const { protect } = require("../middlewares/authMiddleware");
const uploadResume=require("../middlewares/resumeUpload");
// Debug log
console.log(" Loaded session routes:");
console.log({
  createSession,
  getSessionById,
  getMySessions,
  deleteSession,
});

// Check for missing imports
if (!createSession) console.log(" createSession NOT FOUND!");
if (!getSessionById) console.log(" getSessionById NOT FOUND!");
if (!getMySessions) console.log(" getMySessions NOT FOUND!");
if (!deleteSession) console.log(" deleteSession NOT FOUND!");

// ROUTES
router.post("/create", protect, createSession);        // POST /sessions/create
router.get("/my-sessions", protect, getMySessions);    // GET /sessions/my-sessions
router.get("/:id", protect, getSessionById);           // GET /sessions/:id
router.delete("/:id", protect, deleteSession);        // DELETE /sessions/:id

module.exports = router;
