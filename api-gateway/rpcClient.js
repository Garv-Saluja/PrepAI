const amqp = require("amqplib");
const { v4: uuidv4 } = require("uuid");

let connection;
let channel;
let replyQueue;

// Map to store pending RPC responses
const pendingResponses = new Map();

/* -----------------------------------------
   INITIALIZE RPC (RUN ONCE)
------------------------------------------ */
const initRPC = async () => {
  let retries = 10;

  while (retries > 0) {
    try {
      connection = await amqp.connect(process.env.RABBITMQ_URL);
      channel = await connection.createChannel();

      // Create ONE exclusive reply queue for the gateway
      const q = await channel.assertQueue("", { exclusive: true });
      replyQueue = q.queue;

      // Consume responses
      channel.consume(
        replyQueue,
        (msg) => {
          const correlationId = msg.properties.correlationId;
          const resolver = pendingResponses.get(correlationId);

          if (resolver) {
            try {
              resolver(JSON.parse(msg.content.toString()));
            } catch {
              resolver(msg.content.toString());
            }
            pendingResponses.delete(correlationId);
          }
        },
        { noAck: true }
      );

      console.log("RPC connected to RabbitMQ");
      console.log("RPC reply queue:", replyQueue);
      return;
    } catch (err) {
      retries--;
      console.log(
        `RabbitMQ not ready, retrying in 5s... (${retries} left)`
      );
      await new Promise((res) => setTimeout(res, 5000));
    }
  }

  throw new Error("Failed to connect to RabbitMQ after retries");
};

/* -----------------------------------------
   SEND RPC MESSAGE
------------------------------------------ */
const sendRPC = async (queue, payload) => {
  if (!channel || !replyQueue) {
    throw new Error("RPC not initialized. Call initRPC() first.");
  }

  const correlationId = uuidv4();

  return new Promise((resolve) => {
    pendingResponses.set(correlationId, resolve);

    channel.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(payload)),
      {
        correlationId,
        replyTo: replyQueue,
      }
    );
  });
};

/* -----------------------------------------
   EXPORTS
------------------------------------------ */
module.exports = {
  initRPC,
  sendRPC,
};
