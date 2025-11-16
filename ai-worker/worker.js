require("dotenv").config();
const amqp = require("amqplib");
const { GoogleGenAI } = require("@google/genai");
const {
  questionAnswerPrompt,
  questionExplainPrompt,
} = require("./utils/prompts");

const queue = "ai_jobs";

(async () => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const channel = await conn.createChannel();

  await channel.assertQueue(queue);

  console.log("AI Worker READY…");

  channel.consume(queue, async (msg) => {
    const job = JSON.parse(msg.content.toString());
    let response = {};

    try {
      if (job.type === "generate_questions") {
        const prompt = questionAnswerPrompt(
          job.role,
          job.experience,
          job.topicsToFocus,
          job.numberOfQuestions
        );

        const output = await ai.models.generateContent({
          model: "gemini-2.0-flash-lite",
          contents: prompt,
        });

        const clean = output.text.replace(/^```json/, "").replace(/```$/, "");
        response = JSON.parse(clean.trim());
      }

      if (job.type === "explain_question") {
        const prompt = questionExplainPrompt(job.question);

        const output = await ai.models.generateContent({
          model: "gemini-2.0-flash-lite",
          contents: prompt,
        });

        const clean = output.text.replace(/^```json/, "").replace(/```$/, "");
        response = JSON.parse(clean.trim());
      }

      // SEND BACK TO API GATEWAY
      channel.sendToQueue(
        msg.properties.replyTo,
        Buffer.from(JSON.stringify(response)),
        { correlationId: msg.properties.correlationId }
      );
    } catch (err) {
      console.error("AI Worker Error:", err.message);
    }

    channel.ack(msg);
  });
})();
