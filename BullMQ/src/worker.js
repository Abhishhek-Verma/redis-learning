import {Worker} from "bullmq";
import { connection} from "./queue.js";


const emailWorker = new Worker("emails", async (Job) => {
    console.log("Processing email job...", Job.id, Job.name, Job.data);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Email job completed!", Job.id, Job.name, Job.data);
}, {connection}
);

emailWorker.on("completed", (job) => {
    console.log("Job completed:", job.id, job.name, job.data);
});


emailWorker.on("failed", (job, err) => {
    console.log("Job failed:", job.id, job.name, job.data, err);
});

