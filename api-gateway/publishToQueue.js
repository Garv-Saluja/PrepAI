const amqp = require("amqplib");

let connection = null;
let channel = null;

async function connectRabbitMQ() {
  if (connection && channel) return { connection, channel };

  try {
    console.log("Connecting to RabbitMQ...");
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();

    console.log("RabbitMQ connection established.");
    return { connection, channel };
  } catch (err) {
    console.error("Error connecting to RabbitMQ:", err.message);
    throw err;
  }
}

module.exports = async function publishToQueue(queue, data) {
  const { channel } = await connectRabbitMQ();

  try {
    await channel.assertQueue(queue, { durable: true });
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)));

    console.log(`Message sent to queue "${queue}"`);
  } catch (err) {
    console.error("Failed to publish message:", err.message);
  }
};
