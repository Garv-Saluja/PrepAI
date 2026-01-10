require("dotenv").config();
const amqp = require("amqplib");
const pdfParse = require("pdf-parse");
const Groq = require("groq-sdk");

const {
  questionAnswerPrompt,
  questionExplainPrompt,
  resumeParsePrompt,
} = require("./utils/prompts");

const QUEUE = "ai_jobs";

/* ===============================
   LOGGING
=============================== */
const log = {
  info: (...a) => console.log("[AI]", ...a),
  warn: (...a) => console.warn("[AI WARN]", ...a),
  error: (...a) => console.error("[AI ERROR]", ...a),
};

/* ===============================
   SAFE JSON PARSERS
=============================== */
const extractJSON = (text) => {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
};

const extractJSONArray = (text) => {
  if (!text) return null;
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
};

/* ===============================
   RABBITMQ REPLY HELPER
=============================== */
const reply = (channel, msg, payload) => {
  if (!msg.properties.replyTo) return;
  channel.sendToQueue(
    msg.properties.replyTo,
    Buffer.from(JSON.stringify(payload)),
    { correlationId: msg.properties.correlationId }
  );
};

/* ===============================
   WORKER START
=============================== */
(async () => {
  // 🔴 ENV CHECKS (REQUIRED)
  if (!process.env.RABBITMQ_URL) {
    log.error("RABBITMQ_URL is missing");
    process.exit(1);
  }

  if (!process.env.GROQ_API_KEY) {
    log.error("GROQ_API_KEY is missing");
    process.exit(1);
  }

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const channel = await conn.createChannel();
  await channel.assertQueue(QUEUE);

  log.info("AI Worker ready and listening on queue:", QUEUE);

  channel.consume(QUEUE, async (msg) => {
    const job = JSON.parse(msg.content.toString());
    log.info("Job received:", job.type);

    try {
      /* ===============================
         PARSE RESUME
      =============================== */
      if (job.type === "parse_resume") {
        const buffer = Buffer.from(job.file, "base64");
        const pdf = await pdfParse(buffer);

        const prompt = resumeParsePrompt(pdf.text.slice(0, 12000));

        const res = await groq.chat.completions.create({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0,
        });

        const parsed = extractJSON(res.choices[0].message.content);
        if (!parsed || typeof parsed.experience !== "number") {
          throw new Error("Resume parsing failed: Invalid JSON");
        }

        reply(channel, msg, parsed);
      }

      /* ===============================
         GENERATE QUESTIONS
      =============================== */
      if (job.type === "generate_questions") {
        const prompt = questionAnswerPrompt(
          job.role,
          job.experience,
          job.topicsToFocus,
          job.numberOfQuestions
        );

        const res = await groq.chat.completions.create({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        });

        const questions = extractJSONArray(res.choices[0].message.content);
        if (!Array.isArray(questions) || !questions.length) {
          throw new Error("Question generation failed: Invalid JSON array");
        }

        reply(channel, msg, questions);
      }

      /* ===============================
         EXPLAIN QUESTION
      =============================== */
      if (job.type === "explain_question") {
        const prompt = questionExplainPrompt(job.question);

        const res = await groq.chat.completions.create({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        });

        const explanation = res.choices[0].message.content.trim();
        if (!explanation) {
          throw new Error("Explanation generation failed");
        }

        reply(channel, msg, { explanation });
      }
    } catch (err) {
      log.error("AI job failed:", err.message);
      reply(channel, msg, {
        error: true,
        message: err.message,
      });
    }

    channel.ack(msg);
  });
})();
