const amqp = require("amqplib");
const { v4: uuidv4 } = require("uuid");

let channel;

async function initRPC() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  channel = await conn.createChannel();
}

async function sendRPC(queue, payload) {
  if (!channel) {
    throw new Error("RPC channel not initialized");
  }

  const correlationId = uuidv4();
  const replyQueue = await channel.assertQueue("", { exclusive: true });

  return new Promise((resolve, reject) => {
    channel.consume(
      replyQueue.queue,
      (msg) => {
        if (msg.properties.correlationId === correlationId) {
          const data = JSON.parse(msg.content.toString());
          resolve(data);
        }
      },
      { noAck: true }
    );

    channel.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(payload)),
      {
        correlationId,
        replyTo: replyQueue.queue,
      }
    );
  });
}

module.exports = {
  initRPC,
  sendRPC,
};