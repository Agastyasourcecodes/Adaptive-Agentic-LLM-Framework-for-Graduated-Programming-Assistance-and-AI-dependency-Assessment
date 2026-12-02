import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import mentorRoutes from "./routes/mentorRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import knowledgeRoutes from "./routes/knowledgeRoutes.js";
import runnerRoutes from "./routes/runnerRoutes.js";
import labRoutes from "./routes/labRoutes.js";
import { listProviders, DEFAULT_PROVIDER } from "./services/llmRouter.js";

const app = express();
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((s) => s.trim())
  : ["http://localhost:5173", "http://127.0.0.1:5173"];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, defaultProvider: DEFAULT_PROVIDER, providers: listProviders() });
});

app.use("/api/auth", authRoutes);
app.use("/api/mentor", mentorRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/knowledge", knowledgeRoutes);
app.use("/api/runner", runnerRoutes);
app.use("/api/lab", labRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] Adaptive AI Coding Mentor backend running on http://localhost:${PORT}`);
  });
});
