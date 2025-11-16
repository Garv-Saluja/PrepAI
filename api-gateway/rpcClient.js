const amqp = require("amqplib");
const { v4: uuidv4 } = require("uuid");

let channel;
let replyQueue;

async function setup() {
  const connection = await amqp.connect(process.env.RABBITMQ_URL);
  channel = await connection.createChannel();

  const q = await channel.assertQueue("", { exclusive: true });
  replyQueue = q.queue;

  console.log("API Gateway RPC reply queue:", replyQueue);
}

async function sendRPC(queueName, payload) {
  if (!channel) await setup();

  return new Promise((resolve) => {
    const correlationId = uuidv4();

    channel.consume(
      replyQueue,
      (msg) => {
        if (msg.properties.correlationId === correlationId) {
          resolve(JSON.parse(msg.content.toString()));
        }
      },
      { noAck: true }
    );

    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(payload)), {
      correlationId,
      replyTo: replyQueue,
    });
  });
}

module.exports = sendRPC;
