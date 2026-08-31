# RabbitMQ Producer-Consumer

A simple **RabbitMQ Producer-Consumer** project using **Node.js, Express.js, RabbitMQ, Docker and amqplib**.

This project demonstrates how a Producer sends tasks to a RabbitMQ queue and multiple Consumers/Workers process those tasks.

## 🛠️ Technologies Used

* Node.js
* Express.js
* RabbitMQ
* Docker
* amqplib

## 📁 Project Structure

```text
rabbitmq/
│
├── producer/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── consumer/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

## ⚙️ How It Works

```text
Client
   │
   │ GET /send
   ▼
Producer
   │
   │ sendToQueue()
   ▼
RabbitMQ
   │
   ├──► Worker 1
   ├──► Worker 2
   └──► Worker 3
```

### Producer

The Producer creates tasks and sends them to the `task_queue` in RabbitMQ.

Send a task using:

```text
GET http://localhost:3000/send
```

### Consumer / Worker

The Consumer continuously listens to the `task_queue` and processes the tasks.

Multiple workers can be started, and RabbitMQ distributes the tasks between them.

---

# 🐳 Docker Setup

RabbitMQ can be easily run using Docker.

Make sure **Docker Desktop** is installed and running.

### 1. Run RabbitMQ

```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:4-management
```

This starts RabbitMQ with the Management UI.

### 2. Check Container

```bash
docker ps
```

You should see the `rabbitmq` container running.

### 3. RabbitMQ Management UI

Open:

```text
http://localhost:15672
```

Default login:

```text
Username: guest
Password: guest
```

### 4. RabbitMQ Connection

The Node.js applications connect to RabbitMQ using:

```text
amqp://localhost
```

---

# 🚀 Run the Project

## 1. Start RabbitMQ

If the container is already created:

```bash
docker start rabbitmq
```

## 2. Start Producer

Open a terminal:

```bash
cd producer
npm install
node server.js
```

Producer runs on:

```text
http://localhost:3000
```

Send a task:

```text
http://localhost:3000/send
```

## 3. Start Consumer

Open another terminal:

```bash
cd consumer
npm install
node server.js 4001 Worker-1
```

Start another worker:

```bash
node server.js 4002 Worker-2
```

You can also start a third worker:

```bash
node server.js 4003 Worker-3
```

Now all workers listen to the same RabbitMQ queue.

---

# 📌 Important RabbitMQ Concepts

### Queue

`task_queue` stores tasks until a worker processes them.

### Producer

Creates and sends tasks to the queue.

### Consumer / Worker

Receives and processes tasks from the queue.

### Prefetch

```js
channel.prefetch(1);
```

A worker receives only one task at a time.

This helps RabbitMQ distribute tasks fairly between workers.

### Acknowledgement

```js
channel.ack(msg);
```

The worker tells RabbitMQ that the task has been successfully processed.

---

# 🔄 Example

If 3 workers are running:

```text
Task #1 → Worker-1
Task #2 → Worker-2
Task #3 → Worker-3
Task #4 → Worker-1
Task #5 → Worker-2
Task #6 → Worker-3
```

RabbitMQ distributes the tasks among available workers.

---

# 🎯 What This Project Teaches

* Message Queues
* RabbitMQ
* Producer-Consumer Pattern
* Worker Architecture
* Task Distribution
* Acknowledgements
* Prefetch
* Running RabbitMQ with Docker
