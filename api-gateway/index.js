require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { createProxyMiddleware } = require("http-proxy-middleware");
const { initRPC, sendRPC } = require("./rpcClient");

const app = express();

/* ======================================================
   BASIC LOGGER
====================================================== */
app.use((req, res, next) => {
  console.log("\n[GATEWAY]");
  console.log("Method:", req.method);
  console.log("URL:", req.originalUrl);
  console.log("Content-Type:", req.headers["content-type"]);
  next();
});

/* ======================================================
   CORS (ENV BASED)
====================================================== */
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Authorization", "Content-Type"],
  })
);

/* ======================================================
   MULTER
====================================================== */
const upload = multer({
  storage: multer.memoryStorage(),
});

/* ======================================================
   JSON BODY PARSER
====================================================== */
app.use(express.json());

/* ======================================================
   JSON PROXY HELPER
====================================================== */
function jsonProxy(prefix, target) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: { [`^${prefix}`]: "" },

    onProxyReq(proxyReq, req) {
      if (req.headers.authorization) {
        proxyReq.setHeader("Authorization", req.headers.authorization);
      }

      if (
        req.method !== "GET" &&
        req.headers["content-type"]?.includes("application/json") &&
        req.body
      ) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },

    onError(err) {
      console.error("[GATEWAY] Proxy error:", err.message);
    },
  });
}

/* ======================================================
   AUTH SERVICE
====================================================== */
app.use(
  "/auth",
  jsonProxy("/auth", process.env.AUTH_SERVICE_URL)
);

/* ======================================================
   RESUME → FULL SESSION FLOW
====================================================== */
app.post(
  "/sessions/create-from-resume",
  upload.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Resume file is required",
        });
      }

      const token = req.headers.authorization;

      /* 1️⃣ Parse resume */
      const parsed = await sendRPC("ai_jobs", {
        type: "parse_resume",
        file: req.file.buffer.toString("base64"),
      });

      const { role, experience, topics } = parsed;

      /* 2️⃣ Create session */
      const sessionRes = await fetch(
        `${process.env.SESSION_SERVICE_URL}/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
          body: JSON.stringify({
            role,
            experience,
            topicsToFocus: Array.isArray(topics)
              ? topics.join(", ")
              : topics,
            description: "Generated from resume",
          }),
        }
      );

      const sessionData = await sessionRes.json();
      if (!sessionData?.session?._id) {
        throw new Error("Session creation failed");
      }

      const sessionId = sessionData.session._id;

      /* 3️⃣ Generate questions */
      const questions = await sendRPC("ai_jobs", {
        type: "generate_questions",
        role,
        experience,
        topicsToFocus: topics,
        numberOfQuestions: 10,
      });

      /* 4️⃣ Attach questions */
      await fetch(
        `${process.env.QUESTION_SERVICE_URL}/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
          body: JSON.stringify({
            sessionId,
            questions,
          }),
        }
      );

      res.status(201).json({ success: true, sessionId });
    } catch (err) {
      console.error("[GATEWAY] Resume flow error:", err.message);
      res.status(500).json({
        success: false,
        message: "Resume session creation failed",
      });
    }
  }
);

/* ======================================================
   SESSION SERVICE
====================================================== */
app.use(
  "/sessions",
  jsonProxy("/sessions", process.env.SESSION_SERVICE_URL)
);

/* ======================================================
   QUESTION SERVICE
====================================================== */
app.use(
  "/questions",
  jsonProxy("/questions", process.env.QUESTION_SERVICE_URL)
);

/* ======================================================
   AI RPC ROUTES
====================================================== */
app.post("/ai/generate-questions", async (req, res) => {
  try {
    const result = await sendRPC("ai_jobs", {
      type: "generate_questions",
      ...req.body,
    });
    res.json(result);
  } catch {
    res.status(500).json({ message: "AI worker error" });
  }
});

app.post("/ai/generate-explanation", async (req, res) => {
  try {
    const result = await sendRPC("ai_jobs", {
      type: "explain_question",
      ...req.body,
    });
    res.json(result);
  } catch {
    res.status(500).json({ message: "AI worker error" });
  }
});

/* ======================================================
   START SERVER (ENV SAFE)
====================================================== */
(async () => {
  await initRPC();

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`[GATEWAY] API Gateway running on port ${PORT}`);
  });
})();
