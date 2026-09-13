import { Queue } from "bullmq";

const connection = {
    host : "localhost",
    port : 6379,
}
const downloadQueue = new Queue("downloads",{connection});

export {connection,downloadQueue};