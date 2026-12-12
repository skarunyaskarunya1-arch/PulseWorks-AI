import "dotenv/config";
import mongoose from "mongoose";
import { INDEX_NAME, getClient, upsertTasks } from "./rag.js";

await getClient().indexes.create({
  name: INDEX_NAME,
  schema: { fields: { chunk_text: { type: "string", embed: { model: "llama-text-embed-v2", dimension: 1024 } } } },
  waitUntilReady: true,
  suppressConflicts: true,
});

await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || "pulseworksDB" });
const tasks = await mongoose.connection.collection("tasks").find().toArray();
await upsertTasks(tasks);
console.log(`Indexed ${tasks.length} tasks`);
await mongoose.disconnect();