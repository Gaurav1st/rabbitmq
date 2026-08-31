// import express from 'express';
// import amqp from 'amqplib';

// const app = express();
// const port = 4000;
// const queue = 'hello';

// let channel;

// // Server start hote hi 1 baar connect karein
// async function initRabbitMQ() {
//   try {
//     const connection = await amqp.connect('amqp://localhost');
//     channel = await connection.createChannel();
//     await channel.assertQueue(queue, { durable: true });
//     console.log(" [*] Connected to RabbitMQ successfully");
//   } catch (err) {
//     console.error("RabbitMQ Error:", err);
//   }
// }

// // Browser hit karne par queue se 1 message pull karega
// app.get("/", async (req, res) => {
//   if (!channel) {
//     return res.status(503).json({ error: "RabbitMQ channel not ready" });
//   }

//   try {
//     // channel.get single message nikalta hai bina continuous loop ke
//     const msg = await channel.get(queue, { noAck: true });

//     if (msg) {
//       const messageText = msg.content.toString();
//       console.log(" [x] Fetched message:", messageText);
//       res.json({
//         status: "success",
//         message: messageText
//       });
//     } else {
//       res.json({
//         status: "empty",
//         message: "No messages currently in queue"
//       });
//     }
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// app.listen(port, async () => {
//   console.log(`Consumer service running at http://localhost:${port}`);
//   await initRabbitMQ();
// });

//simple producer consumer code

import express from 'express';
import amqp from 'amqplib';

const app = express();

// Terminal arguments se Port aur Name lo (default: Port 4001, Name Worker-1)
const port = process.argv[2] || 4001;
const workerName = process.argv[3] || "Worker-1";
const queue = 'task_queue';

let processedCount = 0;

// 1. Background RabbitMQ Worker
async function startWorker() {
  try {
    const connection = await amqp.connect('amqp://localhost');
    const channel = await connection.createChannel();

    await channel.assertQueue(queue, { durable: true });

    // Fair Dispatch: 1 worker ek time par 1 task hi uthayega
    channel.prefetch(1);

    console.log(` [*] ${workerName} listening on "${queue}"...`);

    channel.consume(queue, async (msg) => {
      if (msg !== null) {
        const task = msg.content.toString();
        console.log(` [x] ${workerName} started: ${task}`);

        // 2 Second ka kaam simulate karne ke liye delay
        await new Promise((resolve) => setTimeout(resolve, 5000));

        processedCount++;
        console.log(` [✓] ${workerName} finished: ${task}`);

        // Acknowledge task completion
        channel.ack(msg);
      }
    }, { noAck: false });

  } catch (error) {
    console.error(`Error in ${workerName}:`, error);
  }
}

// 2. Health check endpoint (Browser par worker status dekhne ke liye)
app.get('/', (req, res) => {
  res.json({
    worker: workerName,
    port: port,
    totalTasksCompleted: processedCount
  });
});

// 3. Server start
app.listen(port, async () => {
  console.log(`Worker Server [${workerName}] running at http://localhost:${port}`);
  await startWorker();
});