import express from "express";
import multer from "multer";
import mammoth from "mammoth";
import XLSX from "xlsx";
import mongoose from "mongoose";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const ai = new GoogleGenAI({ apiKey: process.env.OPENAI_API_KEY }); // your Gemini key
const chatModel = process.env.OPENAI_MODEL || "gemini-3.5-flash-lite";

const Doc = mongoose.model("Doc", new mongoose.Schema({ owner: mongoose.Schema.Types.ObjectId, name: String, text: String }));
const Chunk = mongoose.model("Chunk", new mongoose.Schema({ docId: mongoose.Schema.Types.ObjectId, text: String, embedding: [Number] }));

const generate = async (contents) => (await ai.models.generateContent({ model: chatModel, contents })).text;

// turns text into numbers so we can search by meaning
async function embed(texts) {
  const out = [];
  for (let i = 0; i < texts.length; i += 100) {
    const res = await ai.models.embedContent({ model: "gemini-embedding-001", contents: texts.slice(i, i + 100), config: { outputDimensionality: 768 } });
    out.push(...res.embeddings.map((e) => e.values));
  }
  return out;
}

// reads text out of each file type
async function extractText({ buffer, mimetype, originalname }) {
  const name = originalname.toLowerCase();
  if (name.endsWith(".docx")) return (await mammoth.extractRawText({ buffer })).value;
  if (/\.(xlsx|xls)$/.test(name)) {
    const wb = XLSX.read(buffer);
    return wb.SheetNames.map((s) => XLSX.utils.sheet_to_csv(wb.Sheets[s])).join("\n");
  }
  if (mimetype === "application/pdf" || mimetype.startsWith("image/")) {
    return generate([{ inlineData: { mimeType: mimetype, data: buffer.toString("base64") } }, { text: "Extract all the text from this file. Return only the text." }]);
  }
  if (mimetype.startsWith("text/") || /\.(txt|md|csv|json)$/.test(name)) return buffer.toString("utf8");
  throw new Error("Unsupported file type");
}

const chunk = (text) => {
  const out = [];
  for (let i = 0; i < text.length; i += 800) out.push(text.slice(i, i + 1000)); // 200 overlap
  return out;
};

const cosine = (a, b) => {
  let d = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; }
  return d / Math.sqrt(x * y);
};

const safe = (fn) => (req, res, next) => fn(req, res).catch(next);

const findDoc = async (req, res) => {
  const doc = mongoose.isValidObjectId(req.params.id) && await Doc.findOne({ _id: req.params.id, owner: req.user._id });
  if (!doc) res.status(404).json({ error: "Document not found." });
  return doc;
};

router.post("/upload", upload.single("file"), safe(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Choose a file." });
  const text = await extractText(req.file);
  if (!text.trim()) return res.status(400).json({ error: "No text found." });
  const parts = chunk(text);
  const vectors = await embed(parts);
  const doc = await Doc.create({ owner: req.user._id, name: req.file.originalname, text });
  await Chunk.insertMany(parts.map((p, i) => ({ docId: doc._id, text: p, embedding: vectors[i] })));
  res.json({ id: doc._id, name: doc.name });
}));

router.post("/:id/ask", safe(async (req, res) => {
  const doc = await findDoc(req, res);
  if (!doc) return;
  const question = String(req.body.question || "").trim();
  if (!question) return res.status(400).json({ error: "Type a question." });
  const [q] = await embed([question]);
  const chunks = await Chunk.find({ docId: doc._id }).lean();
  const context = chunks
    .map((c) => ({ text: c.text, score: cosine(q, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((c) => c.text)
    .join("\n---\n");
  res.json({ answer: await generate(`Answer only from this context. If it is not there, say so.\n\nContext:\n${context}\n\nQuestion: ${question}`) });
}));

router.post("/:id/summarize", safe(async (req, res) => {
  const doc = await findDoc(req, res);
  if (!doc) return;
  res.json({ answer: await generate(`Summarize this document in clear points:\n\n${doc.text}`) });
}));

router.use((error, _req, res, _next) => res.status(500).json({ error: error.message }));

export default router;