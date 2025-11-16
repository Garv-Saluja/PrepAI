const Session = require("../models/Session");
const Question = require("../models/Question");

/* -------------------------------------------------------
   CREATE SESSION
------------------------------------------------------- */
const createSession = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, description, questions } = req.body;

    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Invalid user token" });
    }

    const session = await Session.create({
      user: userId,
      role,
      experience,
      topicsToFocus,
      description,
    });

    let questionsDocs = [];

    if (Array.isArray(questions) && questions.length > 0) {
      questionsDocs = await Promise.all(
        questions.map(async (q) => {
          const question = await Question.create({
            session: session._id,
            question: q.question,
            answer: q.answer,
          });
          return question._id;
        })
      );
    }

    session.questions = questionsDocs;
    await session.save();

    res.status(201).json({ success: true, session });
  } catch (error) {
    console.log("CREATE SESSION ERROR:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/* -------------------------------------------------------
   GET SESSION BY ID
------------------------------------------------------- */
const getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate({
        path: "questions",
        options: { sort: { isPinned: -1, createdAt: 1 } },
      })
      .exec();

    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    res.status(200).json({ success: true, session });
  } catch (error) {
    console.log("GET SESSION ERROR:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/* -------------------------------------------------------
   GET ALL SESSIONS FOR USER
------------------------------------------------------- */
const getMySessions = async (req, res) => {
  try {
    const userId = req.user?._id;

    const sessions = await Session.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate("questions");

    res.status(200).json(sessions);
  } catch (error) {
    console.log("GET MY SESSIONS ERROR:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/* -------------------------------------------------------
   DELETE SESSION
------------------------------------------------------- */
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    // Orphan check
    if (!session.user) {
      await Question.deleteMany({ session: session._id });
      await session.deleteOne();

      return res.status(200).json({
        success: true,
        message: "Orphan session removed automatically",
      });
    }

    // Authorization check
    if (session.user.toString() !== req.user._id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to delete",
      });
    }

    await Question.deleteMany({ session: session._id });
    await session.deleteOne();

    res.status(200).json({
      success: true,
      message: "Session deleted successfully",
    });
  } catch (error) {
    console.log("DELETE SESSION ERROR:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/* -------------------------------------------------------
   EXPORT CONTROLLERS
------------------------------------------------------- */
module.exports = {
  createSession,
  getSessionById,   
  getMySessions,
  deleteSession,
};
