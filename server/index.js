import "dotenv/config";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import multer from "multer";

const app = express();
const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET || "development-only-change-me";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const apiMethods = ["GET", "POST", "PUT", "DELETE"];

app.use(helmet());
app.use(cors({ origin: clientOrigin, methods: apiMethods, allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "1mb" }));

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
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  dueDate: { type: String, required: true },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  avatarUrl: String,
  avatarPublicId: String,
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  status: { type: String, enum: ["Planning", "Active", "Completed"], default: "Planning" },
  color: { type: String, default: "#DE7272" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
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

function signUser(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, jwtSecret, { expiresIn: "2h" });
}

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

function requireDatabase(res) {
  if (!isDatabaseReady()) {
    res.status(503).json({ message: "MongoDB Atlas is not connected. Configure MONGODB_URI first." });
    return false;
  }
  return true;
}

app.get("/api/health", (_req, res) => res.json({ ok: true, database: isDatabaseReady() ? "mongodb-atlas" : "not-connected" }));

app.post("/api/auth/register", async (req, res, next) => {
  try {
    if (!requireDatabase(res)) return;
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password || password.length < 8) return sendValidationError(res, "Full name, email, and an 8-character password are required.");
    const normalizedEmail = String(email).toLowerCase().trim();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: "An account with that email already exists." });
    const user = await User.create({ fullName, email: normalizedEmail, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ user: user.toSafeJSON(), token: signUser(user) });
  } catch (error) { next(error); }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    if (!requireDatabase(res)) return;
    const user = await User.findOne({ email: String(req.body.email || "").toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.password))) return res.status(401).json({ message: "Invalid email or password." });
    res.json({ user: user.toSafeJSON(), token: signUser(user) });
  } catch (error) { next(error); }
});

app.get("/api/auth/me", requireAuth, (req, res) => res.json({ user: req.user.toSafeJSON() }));

app.get("/api/tasks", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; res.json(await Task.find({ $or: [{ owner: req.user._id }, { owner: { $exists: false } }] }).sort({ createdAt: -1 }).lean()); } catch (error) { next(error); }
});

app.get("/api/tasks/:id", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid task id."); const task = await Task.findById(req.params.id); if (!task) return res.status(404).json({ message: "Task not found." }); res.json(task); } catch (error) { next(error); }
});

app.post("/api/tasks", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; const task = await Task.create({ ...req.body, owner: req.user._id }); res.status(201).json(task); } catch (error) { next(error); }
});

app.put("/api/tasks/:id", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid task id."); const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, req.body, { new: true, runValidators: true }); if (!task) return res.status(404).json({ message: "Task not found." }); res.json(task); } catch (error) { next(error); }
});

app.delete("/api/tasks/:id", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid task id."); const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id }); if (!task) return res.status(404).json({ message: "Task not found." }); res.json({ message: "Task deleted." }); } catch (error) { next(error); }
});

app.get("/api/projects", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; res.json(await Project.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean()); } catch (error) { next(error); }
});

app.post("/api/projects", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (!req.body.name?.trim()) return sendValidationError(res, "Project name is required."); const project = await Project.create({ ...req.body, owner: req.user._id }); res.status(201).json(project); } catch (error) { next(error); }
});

app.put("/api/projects/:id", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid project id."); const project = await Project.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, req.body, { new: true, runValidators: true }); if (!project) return res.status(404).json({ message: "Project not found." }); res.json(project); } catch (error) { next(error); }
});

app.delete("/api/projects/:id", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid project id."); const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id }); if (!project) return res.status(404).json({ message: "Project not found." }); if (project.coverPublicId && process.env.CLOUDINARY_CLOUD_NAME) await cloudinary.uploader.destroy(project.coverPublicId); res.json({ message: "Project deleted." }); } catch (error) { next(error); }
});

app.get("/api/users", requireAuth, async (_req, res, next) => { try { if (!requireDatabase(res)) return; res.json((await User.find().sort({ createdAt: -1 })).map((user) => user.toSafeJSON())); } catch (error) { next(error); } });
app.get("/api/users/:id", requireAuth, async (req, res, next) => { try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid user id."); const user = await User.findById(req.params.id); if (!user) return res.status(404).json({ message: "User not found." }); res.json(user.toSafeJSON()); } catch (error) { next(error); } });
app.post("/api/users", requireAuth, async (req, res, next) => { try { if (!requireDatabase(res)) return; const { fullName, email, password } = req.body; if (!fullName || !email || !password) return sendValidationError(res, "Full name, email, and password are required."); const user = await User.create({ fullName, email: String(email).toLowerCase().trim(), password: await bcrypt.hash(password, 12) }); res.status(201).json(user.toSafeJSON()); } catch (error) { next(error); } });
app.put("/api/users/:id", requireAuth, async (req, res, next) => { try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid user id."); const updates = { ...req.body }; if (updates.password) updates.password = await bcrypt.hash(updates.password, 12); const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select("+password"); if (!user) return res.status(404).json({ message: "User not found." }); res.json(user.toSafeJSON()); } catch (error) { next(error); } });
app.delete("/api/users/:id", requireAuth, async (req, res, next) => { try { if (!requireDatabase(res)) return; if (!isId(req.params.id)) return sendValidationError(res, "Invalid user id."); const user = await User.findByIdAndDelete(req.params.id); if (!user) return res.status(404).json({ message: "User not found." }); res.json({ message: "User deleted." }); } catch (error) { next(error); } });

function uploadToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => cloudinary.uploader.upload_stream({ folder, resource_type: "image" }, (error, result) => error ? reject(error) : resolve(result)).end(buffer));
}

app.put("/api/users/me/avatar", requireAuth, upload.single("avatar"), async (req, res, next) => {
  try {
    if (!requireDatabase(res)) return;
    if (!req.file) return sendValidationError(res, "Upload a JPG, JPEG, PNG, or WEBP image under 2 MB.");
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({ message: "Cloudinary is not configured." });
    const result = await uploadToCloudinary(req.file.buffer, "pulseworks/profiles");
    if (req.user.avatarPublicId) await cloudinary.uploader.destroy(req.user.avatarPublicId);
    req.user.avatarUrl = result.secure_url;
    req.user.avatarPublicId = result.public_id;
    await req.user.save();
    res.json({ user: req.user.toSafeJSON() });
  } catch (error) { next(error); }
});

app.put("/api/projects/:id/cover", requireAuth, upload.single("cover"), async (req, res, next) => {
  try {
    if (!requireDatabase(res)) return;
    if (!isId(req.params.id)) return sendValidationError(res, "Invalid project id.");
    if (!req.file) return sendValidationError(res, "Upload a JPG, JPEG, PNG, or WEBP image under 2 MB.");
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({ message: "Cloudinary is not configured." });
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
    if (!project) return res.status(404).json({ message: "Project not found." });
    const result = await uploadToCloudinary(req.file.buffer, "pulseworks/projects");
    if (project.coverPublicId) await cloudinary.uploader.destroy(project.coverPublicId);
    project.coverUrl = result.secure_url;
    project.coverPublicId = result.public_id;
    await project.save();
    res.json(project);
  } catch (error) { next(error); }
});

app.delete("/api/users/me/avatar", requireAuth, async (req, res, next) => {
  try { if (!requireDatabase(res)) return; if (req.user.avatarPublicId) await cloudinary.uploader.destroy(req.user.avatarPublicId); req.user.avatarUrl = undefined; req.user.avatarPublicId = undefined; await req.user.save(); res.json({ user: req.user.toSafeJSON() }); } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError || error?.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "Image must be smaller than 2 MB." });
  if (error?.name === "ValidationError") return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(" ") });
  if (error?.code === 11000) return res.status(409).json({ message: "A record with that value already exists." });
  console.error(error);
  res.status(500).json({ message: "Unexpected server error." });
});

async function start() {
  if (mongoUri) { await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || "pulseworksDB" }); console.log("Connected to MongoDB Atlas"); }
  else console.warn("MONGODB_URI is not set; API is running without a database connection.");
  app.listen(port, () => console.log(`PulseWorks API listening on http://localhost:${port}`));
}

start().catch((error) => { console.error("MongoDB Atlas connection failed:", error.message); process.exit(1); });
