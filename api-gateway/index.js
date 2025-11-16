require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");
const publishToQueue = require("./publishToQueue");
const sendRPC = require("./rpcClient");
const app = express();

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

/* -----------------------------------------------------
   UNIVERSAL PROXY WITH DEBUG LOGS
----------------------------------------------------- */
function generateProxy(prefix, target) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,

    pathRewrite: {
      [`^${prefix}`]: "",
    },

    onProxyReq: (proxyReq, req, res) => {
      console.log("\n-------------------------------------------");
      console.log(`🔀 Proxy Request → ${target}${req.url}`);
      console.log("Method:", req.method);
      console.log("Original URL:", req.originalUrl);
      console.log("Headers received:", req.headers);

      /* FORWARD AUTH */
      if (req.headers.authorization) {
        console.log("Forwarding Authorization:", req.headers.authorization);
        proxyReq.setHeader("Authorization", req.headers.authorization);
      } else {
        console.log("No Authorization header to forward");
      }

      /* FORWARD BODY */
      if (
        req.method !== "GET" &&
        req.body &&
        Object.keys(req.body).length > 0
      ) {
        const bodyData = JSON.stringify(req.body);
        console.log(" Forwarding Body:", req.body);

        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      } else {
        console.log(" No body to forward");
      }
    },
  });
}

/* MICROSERVICES */
app.use(
  "/auth",
  generateProxy("/auth", `http://auth-service:${process.env.AUTH_PORT}`)
);

app.use(
  "/sessions",
  generateProxy("/sessions", `http://session-service:${process.env.SESSION_PORT}`)
);

app.use(
  "/questions",
  generateProxy("/questions", `http://question-service:${process.env.QUESTION_PORT}`)
);


/* -----------------------------------------
   AI → GENERATE QUESTIONS
------------------------------------------ */
app.post("/ai/generate-questions", async (req, res) => {
  try {
    const result = await sendRPC("ai_jobs", {
      type: "generate_questions",
      ...req.body
    });

    res.json(result);
  } catch (err) {
    console.error("AI RPC Error:", err);
    res.status(500).json({ message: "AI worker error" });
  }
});

/* -----------------------------------------
   AI → GENERATE EXPLANATION
------------------------------------------ */
app.post("/ai/generate-explanation", async (req, res) => {
  try {
    const result = await sendRPC("ai_jobs", {
      type: "explain_question",
      ...req.body
    });

    res.json(result);
  } catch (err) {
    console.error("AI RPC Error:", err);
    res.status(500).json({ message: "AI worker error" });
  }
});



/* START SERVER */
app.listen(process.env.GATEWAY_PORT, () =>
  console.log(` API Gateway running at port ${process.env.GATEWAY_PORT}`)
);
