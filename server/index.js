import "dotenv/config";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import multer from "multer";
import { createServer } from "node:http";
import { Server } from "socket.io";
import logger from "./logger.js";
import documentRoutes from "./documents.js";

const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET || "development-only-change-me";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const managerEmail = (process.env.MANAGER_EMAIL || "").toLowerCase().trim();
const apiMethods = ["GET", "POST", "PUT", "DELETE"];
const io = new Server(httpServer, { cors: { origin: clientOrigin, methods: ["GET", "POST"] } });

app.use(helmet());
app.use(cors({ origin: clientOrigin, methods: apiMethods, allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on("finish", () => logger.info("http_request", { method: req.method, path: req.path, status: res.statusCode, durationMs: Date.now() - startedAt }));
  next();
});

io.use((socket, next) => {
  try { const token = socket.handshake.auth?.token; const payload = jwt.verify(token, jwtSecret); socket.userId = payload.sub; socket.role = payload.role; next(); } catch { next(new Error("Unauthorized socket connection")); }
});
io.on("connection", (socket) => { socket.join(`user:${socket.userId}`); if (socket.role === "manager") socket.join("managers"); });
const emitTaskChange = (task, event = "task:changed") => {
  io.to("managers").emit(event, task);
  const assigneeId = task.assignedTo?._id ?? task.assignedTo;
  if (assigneeId) io.to(`user:${assigneeId.toString()}`).emit(event, task);
};
const populateTask = (task) =>
  task.populate([
    { path: "assignedTo", select: "email fullName" },
    { path: "project", select: "name status color" },
  ]);
const emitProjectChange = (project, event = "project:changed") => { io.to("managers").emit(event, project); (project.members || []).forEach((member) => io.to(`user:${member._id?.toString() || member.toString()}`).emit(event, project)); };

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  employee: { type: String, required: true, trim: true, maxlength: 120 },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  dueDate: { type: String, required: true },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["employee", "manager", "user", "admin"], default: "employee" },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
  avatarUrl: String,
  avatarPublicId: String,
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  status: { type: String, enum: ["Planning", "Active", "Completed"], default: "Planning" },
  color: { type: String, default: "#DE7272" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  coverUrl: String,
  coverPublicId: String,
}, { timestamps: true });

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const value = this.toObject();
  delete value.password;
  delete value.avatarPublicId;
  return value;
};

const Task = mongoose.model("Task", taskSchema);
const User = mongoose.model("User", userSchema);
const Project = mongoose.model("Project", projectSchema);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => callback(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
});

const isDatabaseReady = () => mongoose.connection.readyState === 1;
const isId = (value) => mongoose.isValidObjectId(value);
const sendValidationError = (res, message) => res.status(400).json({ message });
const getToken = (req) => req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null;
const isStrongPassword = (p) => typeof p === "string" && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(p);
const passwordRule = "Password needs 8+ characters with uppercase, lowercase, number and symbol.";

function signUser(user) {
  return jwt.sign({ sub: user._id.toString(), role: normalizedRole(user.role) }, jwtSecret, { expiresIn: "2h" });
}

const normalizedRole = (role) => role === "admin" || role === "manager" ? "manager" : "employee";
const isManager = (user) => normalizedRole(user.role) === "manager";
const isAssignedEmployee = (task, user) => task.assignedTo?.toString() === user._id.toString() || (!task.assignedTo && [user.email, user.fullName].some((value) => value?.trim().toLowerCase() === task.employee?.trim().toLowerCase()));
const canAccessTask = (task, user) => isManager(user) || isAssignedEmployee(task, user);

async function requireAuth(req, res, next) {
  const token = getToken(req);
  if (!token) return res.status(401).json({ message: "Authentication required." });
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = await User.findById(payload.sub);
    if (!req.user) return res.status(401).json({ message: "User no longer exists." });
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}

function requireManager(req, res, next) {
  if (!isManager(req.user)) return res.status(403).json({ message: "Manager access is required for this action." });
  next();
}

const db = (_req, res, next) => isDatabaseReady() ? next() : res.status(503).json({ message: "MongoDB Atlas is not connected. Configure MONGODB_URI first." });
const validId = (name) => (req, res, next) => isId(req.params.id) ? next() : sendValidationError(res, `Invalid ${name} id.`);
const notFound = (res, name) => res.status(404).json({ message: `${name} not found.` });
// wraps each handler so errors reach the error handler (replaces try/catch in every route)
const route = (method, path, ...handlers) => {
  const handler = handlers.pop();
  app[method](path, ...handlers, async (req, res, next) => { try { await handler(req, res); } catch (error) { next(error); } });
};
const findAssignee = (value) => User.findOne({ $or: [{ email: String(value).toLowerCase().trim() }, { fullName: { $regex: `^${String(value).trim()}$`, $options: "i" } }] });
const isMember = (project, user) => project.members.some((member) => member.toString() === user._id.toString());
const employeeIds = (ids) => User.find({ _id: { $in: ids }, role: { $in: ["employee", "user"] } }).distinct("_id");
const hasCloudinary = () => process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;
const imageMessage = "Upload a JPG, JPEG, PNG, or WEBP image under 2 MB.";
app.get("/", (_req, res) => res.json({ name: "PulseWorks API", status: "running", health: "/api/health" }));
app.get("/api/health", (_req, res) => res.json({ ok: true, database: isDatabaseReady() ? "mongodb-atlas" : "not-connected" }));

// ---------- Auth ----------
route("post", "/api/auth/register", db, async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !isStrongPassword(password)) return sendValidationError(res, `Full name and email are required. ${passwordRule}`);
  const normalizedEmail = String(email).toLowerCase().trim();
  if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: "An account with that email already exists." });
  const user = await User.create({ fullName, email: normalizedEmail, password: await bcrypt.hash(password, 12), role: normalizedEmail === managerEmail ? "manager" : "employee" });
  res.status(201).json({ user: user.toSafeJSON(), token: signUser(user) });
});

route("post", "/api/auth/login", db, async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || "").toLowerCase().trim() }).select("+password");
  if (!user) return res.status(401).json({ message: "Invalid email or password." });
  if (user.lockUntil && user.lockUntil > new Date()) return res.status(423).json({ message: "Account temporarily blocked after three failed attempts.", retryAfterSeconds: Math.ceil((user.lockUntil - Date.now()) / 1000) });
  if (user.lockUntil) { user.lockUntil = null; user.loginAttempts = 0; }
  if (!(await bcrypt.compare(String(req.body.password || ""), user.password))) {
    user.loginAttempts += 1;
    const locked = user.loginAttempts >= 3;
    if (locked) user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    if (locked) return res.status(423).json({ message: "Account temporarily blocked after three failed attempts. Try again in 15 minutes.", retryAfterSeconds: 900 });
    const left = 3 - user.loginAttempts;
    return res.status(401).json({ message: `Invalid email or password. ${left} attempt${left === 1 ? "" : "s"} remaining.` });
  }
  user.loginAttempts = 0;
  user.lockUntil = null;
  if (managerEmail && user.email === managerEmail) user.role = "manager";
  await user.save();
  res.json({ user: user.toSafeJSON(), token: signUser(user) });
});

app.get("/api/auth/me", requireAuth, (req, res) => res.json({ user: req.user.toSafeJSON() }));

route("put", "/api/auth/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !isStrongPassword(newPassword)) return sendValidationError(res, `Current password is required. ${passwordRule}`);
  if (currentPassword === newPassword) return sendValidationError(res, "New password must be different from the current password.");
  const user = await User.findById(req.user._id).select("+password");
  if (!(await bcrypt.compare(currentPassword, user.password))) return res.status(401).json({ message: "Current password is incorrect." });
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: "Password changed successfully." });
});

// ---------- Tasks ----------
route("get", "/api/tasks", requireAuth, db, async (req, res) => {
  const query = isManager(req.user) ? {} : { $or: [{ assignedTo: req.user._id }, { assignedTo: { $exists: false }, employee: { $in: [req.user.email, req.user.fullName] } }] };
  res.json(await Task.find(query).populate("assignedTo", "email fullName").populate("project", "name status color").sort({ createdAt: -1 }).lean());
});

route("get", "/api/tasks/:id", requireAuth, db, validId("task"), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task || !canAccessTask(task, req.user)) return notFound(res, "Task");
  res.json(task);
});

route("post", "/api/tasks", requireAuth, requireManager, db, async (req, res) => {
  const assignee = req.body.employee ? await findAssignee(req.body.employee) : null;
  if (!assignee) return sendValidationError(res, "Assign the task to a registered employee name or email.");
  let project;
  if (req.body.project) {
    project = await Project.findOne({ _id: req.body.project, owner: req.user._id });
    if (!project) return notFound(res, "Project");
    if (!isMember(project, assignee)) return sendValidationError(res, "The employee must be allotted to this project first.");
  }
  const task = await Task.create({ ...req.body, owner: req.user._id, assignedTo: assignee._id, project: project?._id });
  await populateTask(task);
  emitTaskChange(task);
  res.status(201).json(task);
});

route("put", "/api/tasks/:id", requireAuth, db, validId("task"), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res, "Task");
  if (!isManager(req.user)) {
    if (!canAccessTask(task, req.user)) return res.status(403).json({ message: "You can only update tasks assigned to you." });
    if (!req.body.status || Object.keys(req.body).some((key) => key !== "status")) return res.status(403).json({ message: "Employees can update task status only." });
    task.status = req.body.status;
  } else {
    const updates = { ...req.body };
    delete updates.assignedTo;
    if (updates.employee || updates.project) {
      const assignee = await findAssignee(updates.employee || task.employee);
      const projectId = updates.project || task.project;
      const project = projectId ? await Project.findOne({ _id: projectId, owner: req.user._id }) : null;
      if (!assignee || (project && !isMember(project, assignee))) return sendValidationError(res, "The assignee must belong to the selected project.");
      updates.assignedTo = assignee._id;
    }
    Object.assign(task, updates);
  }
  await task.save();
  await populateTask(task);
  emitTaskChange(task);
  res.json(task);
});

route("delete", "/api/tasks/:id", requireAuth, requireManager, db, validId("task"), async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return notFound(res, "Task");
  emitTaskChange(task, "task:deleted");
  res.json({ message: "Task deleted." });
});

const aiFailure = (status) => {
  if (status === 400 || status === 401 || status === 403) return "Gemini rejected the request. Check the API key and model name.";
  if (status === 404) return "Gemini model not found. Check OPENAI_MODEL.";
  if (status === 429) return "Gemini free limit reached. Wait and try again.";
  return "Gemini is temporarily unavailable. Try again shortly.";
};

async function askAI(system, user) {
  const baseUrl = process.env.OPENAI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai/";
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gemini-3.5-flash-lite",
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      max_tokens: 2000,
    }),
  });
  if (!response.ok) {
    logger.error("ai_request_failed", { status: response.status, body: await response.text() });
    return { error: aiFailure(response.status) };
  }
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  return text ? { text } : { error: "The AI service returned no answer." };
}

const noAI = (res) => res.status(503).json({ message: "AI is not configured. Add OPENAI_API_KEY to the server .env file." });

route("post", "/api/ai/insights", requireAuth, async (req, res) => {
  const tasks = Array.isArray(req.body.tasks) ? req.body.tasks.slice(0, 100).map(({ title, status, description }) => ({ title, status, description })) : [];
  if (!process.env.OPENAI_API_KEY) return noAI(res);
  const { text, error } = await askAI("You are PulseWorks AI, a concise project operations assistant. Give one practical paragraph of task prioritization advice. Do not invent facts.", JSON.stringify(tasks));
  if (error) return res.status(502).json({ message: error });
  res.json({ insight: text });
});

route("post", "/api/ai/chat", requireAuth, async (req, res) => {
  const question = String(req.body.question || "").trim();
  if (!question || question.length > 1000) return sendValidationError(res, "Ask a question between 1 and 1000 characters.");
  const tasks = Array.isArray(req.body.tasks) ? req.body.tasks.slice(0, 50).map(({ title, status, priority }) => ({ title, status, priority })) : [];
  const q = question.toLowerCase();
  if (q.includes("task") && (q.includes("how many") || q.includes("left") || q.includes("remain"))) {
    const completed = tasks.filter((task) => task.status === "Completed").length;
    const remaining = tasks.length - completed;
    return res.json({ answer: `You have ${remaining} task${remaining === 1 ? "" : "s"} left to complete (${completed} completed out of ${tasks.length}).` });
  }
  if (!process.env.OPENAI_API_KEY) return noAI(res);
  const { text, error } = await askAI("You are PulseWorks AI, a helpful workplace assistant. Answer clearly and concisely. Use workspace context only when relevant, never invent task or company facts, and say when you do not know.", `Workspace task context:\n${JSON.stringify(tasks)}\n\nUser question:\n${question}`);
  if (error) return res.status(502).json({ message: error });
  res.json({ answer: text });
});

// ---------- Projects ----------
route("get", "/api/projects", requireAuth, db, async (req, res) => {
  const query = isManager(req.user) ? { owner: req.user._id } : { members: req.user._id };
  res.json(await Project.find(query).populate("members", "fullName email").sort({ createdAt: -1 }).lean());
});

route("post", "/api/projects", requireAuth, requireManager, db, async (req, res) => {
  if (!req.body.name?.trim()) return sendValidationError(res, "Project name is required.");
  const members = Array.isArray(req.body.memberIds) ? await employeeIds(req.body.memberIds) : [];
  const project = await Project.create({ ...req.body, members, owner: req.user._id });
  const saved = await project.populate("members", "fullName email");
  emitProjectChange(saved);
  res.status(201).json(saved);
});

route("put", "/api/projects/:id", requireAuth, requireManager, db, validId("project"), async (req, res) => {
  const updates = { ...req.body };
  if (Array.isArray(updates.memberIds)) { updates.members = await employeeIds(updates.memberIds); delete updates.memberIds; }
  const project = await Project.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, updates, { new: true, runValidators: true }).populate("members", "fullName email");
  if (!project) return notFound(res, "Project");
  emitProjectChange(project);
  res.json(project);
});

route("delete", "/api/projects/:id", requireAuth, requireManager, db, validId("project"), async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!project) return notFound(res, "Project");
  if (project.coverPublicId && process.env.CLOUDINARY_CLOUD_NAME) await cloudinary.uploader.destroy(project.coverPublicId);
  res.json({ message: "Project deleted." });
});

// ---------- Users ----------
route("get", "/api/users", requireAuth, db, async (_req, res) => res.json((await User.find().sort({ createdAt: -1 })).map((user) => user.toSafeJSON())));

route("get", "/api/users/:id", requireAuth, db, validId("user"), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return notFound(res, "User");
  res.json(user.toSafeJSON());
});

route("post", "/api/users", requireAuth, requireManager, db, async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !isStrongPassword(password)) return sendValidationError(res, `Full name and email are required. ${passwordRule}`);
  const user = await User.create({ fullName, email: String(email).toLowerCase().trim(), password: await bcrypt.hash(password, 12) });
  res.status(201).json(user.toSafeJSON());
});

route("put", "/api/users/:id", requireAuth, requireManager, db, validId("user"), async (req, res) => {
  const updates = { ...req.body };
  if (updates.password) {
    if (!isStrongPassword(updates.password)) return sendValidationError(res, passwordRule);
    updates.password = await bcrypt.hash(updates.password, 12);
  }
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!user) return notFound(res, "User");
  res.json(user.toSafeJSON());
});

route("delete", "/api/users/:id", requireAuth, requireManager, db, validId("user"), async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return notFound(res, "User");
  res.json({ message: "User deleted." });
});

// ---------- Images ----------
function uploadToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => cloudinary.uploader.upload_stream({ folder, resource_type: "image" }, (error, result) => error ? reject(error) : resolve(result)).end(buffer));
}

route("put", "/api/users/me/avatar", requireAuth, upload.single("avatar"), db, async (req, res) => {
  if (!req.file) return sendValidationError(res, imageMessage);
  if (!hasCloudinary()) return res.status(503).json({ message: "Cloudinary is not configured." });
  const result = await uploadToCloudinary(req.file.buffer, "pulseworks/profiles");
  if (req.user.avatarPublicId) await cloudinary.uploader.destroy(req.user.avatarPublicId);
  req.user.avatarUrl = result.secure_url;
  req.user.avatarPublicId = result.public_id;
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
});

route("put", "/api/projects/:id/cover", requireAuth, upload.single("cover"), db, validId("project"), async (req, res) => {
  if (!req.file) return sendValidationError(res, imageMessage);
  if (!hasCloudinary()) return res.status(503).json({ message: "Cloudinary is not configured." });
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) return notFound(res, "Project");
  const result = await uploadToCloudinary(req.file.buffer, "pulseworks/projects");
  if (project.coverPublicId) await cloudinary.uploader.destroy(project.coverPublicId);
  project.coverUrl = result.secure_url;
  project.coverPublicId = result.public_id;
  await project.save();
  res.json(project);
});

route("delete", "/api/users/me/avatar", requireAuth, db, async (req, res) => {
  if (req.user.avatarPublicId) await cloudinary.uploader.destroy(req.user.avatarPublicId);
  req.user.avatarUrl = undefined;
  req.user.avatarPublicId = undefined;
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
});

app.use("/api/docs", requireAuth, documentRoutes);
app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError || error?.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "Image must be smaller than 2 MB." });
  if (error?.name === "ValidationError") return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(" ") });
  if (error?.code === 11000) return res.status(409).json({ message: "A record with that value already exists." });
  logger.error("request_error", { message: error.message, stack: error.stack, path: _req.path, method: _req.method });
  res.status(500).json({ message: "Unexpected server error." });
});

async function start() {
  if (mongoUri) { await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || "pulseworksDB" }); logger.info("mongodb_connected", { database: process.env.MONGODB_DB || "pulseworksDB" }); }
  else logger.warn("mongodb_not_configured");
  httpServer.listen(port, () => logger.info("api_started", { port }));
}

start().catch((error) => { logger.error("mongodb_connection_failed", { message: error.message, stack: error.stack }); process.exit(1); });