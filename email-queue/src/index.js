import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');


const QUEUE_KEY = "queue:emials";

app.post("/emails", async (req, res) => {
    const job={
        to: req.body.to,
        subject: req.body.subject || "No Subject",
        body: req.body.body || "No Body",
    createdAt: new Date().toISOString()
    }
    await redis.rpush(QUEUE_KEY, JSON.stringify(job));
    res.json({queued: true, job});


});

app.get("/emails/process-one", async (req, res) => {
    const rawJob = await redis.lpop(QUEUE_KEY);
    if (!rawJob) {
        return res.json({processed: false, message: "No jobs in the queue"});
    }
    const job = JSON.parse(rawJob);
    // Simulate email sending
    res.json({message:"Email sent", job});
});


app.listen(3000, () => {
    console.log("Server is running on port 3000");
});