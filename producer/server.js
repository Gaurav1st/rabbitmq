// import express from 'express';
// import amqp from 'amqplib';

// const app = express();
// const port = 3000;
// const queue = 'hello';
// let index=1;

// // Body parse karne ke liye middleware
// app.use(express.json());

// let channel;

// // 1. Server start par ek baar connection aur channel initialize karo
// async function initRabbitMQ() {
//   try {
//     const connection = await amqp.connect('amqp://localhost');
//     channel = await connection.createChannel();
//     await channel.assertQueue(queue, { durable: true });
//     console.log(" [*] Connected to RabbitMQ successfully");
//   } catch (error) {
//     console.error("RabbitMQ connection error:", error);
//   }
// }

// // 2. Message bhejne ke liye route (POST use karna standard hai)
// app.get("/send", (req, res) => {
//   if (!channel) {
//     return res.status(503).json({ error: "RabbitMQ not connected yet" });
//   }

//   // JSON body se message read karo
//  const messageData = `message ${index}`;
// const buffer = Buffer.from(JSON.stringify(messageData));
//    index++;

//   // Queue me message push karo
//   channel.sendToQueue(queue, buffer, { persistent: false });
//   console.log(" [x] Sent:", messageData);

//   // Response bhejo taaki request hang na ho
//   res.status(200).json({ status: "Message queued successfully", data: messageData });
// });

// // 3. Server start
// app.listen(port, async () => {
//   console.log(`Producer service running at port ${port}`);
//   await initRabbitMQ();
// });
//simple message queue of producer consumer

import express from 'express';
import amqp from 'amqplib';

const app = express();
const port = 3000;
const queue = 'task_queue';

let channel;
let taskCounter = 1;

// 1. Startup par RabbitMQ connection initialize karo
async function initRabbitMQ() {
  try {
    const connection = await amqp.connect('amqp://localhost');
    channel = await connection.createChannel();
    await channel.assertQueue(queue, { durable: true });
    console.log(" [*] Producer connected to RabbitMQ");
  } catch (error) {
    console.error("RabbitMQ Connection Error:", error);
  }
}

// 2. Task bhejne ke liye HTTP endpoint
app.get('/send', (req, res) => {
  if (!channel) {
    return res.status(503).json({ error: "RabbitMQ not ready yet" });
  }

  const taskName = `Task #${taskCounter++}`;
  
  // Message ko queue me push karo
  channel.sendToQueue(queue, Buffer.from(taskName), { persistent: true });
  console.log(` [->] Sent to queue: ${taskName}`);

  res.json({
    status: "Success",
    message: `${taskName} queued successfully!`
  });
});

// 3. Server start
app.listen(port, async () => {
  console.log(`Producer Server running at http://localhost:${port}`);
  await initRabbitMQ();
});

// [Client / Browser]
//        │
//        ▼ (GET /send)
// [Producer Service] ─── (sendToQueue) ───► [ RabbitMQ Queue ]
//                                                   │
//                   ┌───────────────────────────────┼───────────────────────────────┐
//                   ▼                               ▼                               ▼
//           [ Worker 1 (4001) ]             [ Worker 2 (4002) ]             [ Worker 3 (4003) ]
//              (Task 1, 4)                     (Task 2, 5)                     (Task 3, 6)



// **RabbitMQ Work Queue (Quick Notes)**

// * **Producer:** Task banata hai aur RabbitMQ Queue (`task_queue`) me push karke free ho jata hai (Asynchronous).
// * **Queue:** Buffer ki tarah kaam karti hai jisme tasks line se store rehte hain.
// * **Workers (Consumers):** Background me run hone wale multiple servers jo queue se tasks uthakar process karte hain.

// ---

// **4 Golden Rules / Keywords**

// 1. **Round Robin:** RabbitMQ tasks ko baari-baari saare workers me distribute karta hai (Task 1 $\rightarrow$ W1, Task 2 $\rightarrow$ W2, Task 3 $\rightarrow$ W3).
// 2. **`prefetch(1)` (Fair Dispatch):** Ek worker ko ek time par sirf 1 hi task milta hai. Jo worker free hoga, agla task wahi uthayega.
// 3. **Manual Ack (`channel.ack`):** Task complete hone par worker broker ko batata hai. Agar worker crash ho jaye, toh bina `ack` ke task doosre worker ko auto-assign ho jata hai (**No Data Loss**).
// 4. **`durable` & `persistent`:** Queue aur Messages ko hard disk par save rakhta hai taaki server restart hone par bhi data safe rahe.

// ---

// > **Summary:** Producer fast speed se tasks bhejta hai, aur multiple Workers parallelly load divide karke tasks process karte hain.