import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";

const app = express();
const PORT = process.env.PORT || 3004;

if (!process.env.JWT_SECRET) {
  console.error(
    "JWT_SECRET is required. Copy .env.example to .env and configure it.",
  );
  process.exit(1);
}

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5174" }));
app.use(express.json({ limit: "1mb" }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", service: "IncidentHub API" }),
);
app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);

app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === 11000)
    return res
      .status(409)
      .json({ message: "A record with this value already exists" });
  if (error.name === "ValidationError")
    return res.status(400).json({ message: error.message });
  res.status(500).json({ message: "Internal server error" });
});

connectDB()
  .then(() =>
    app.listen(PORT, () =>
      console.log(`IncidentHub API running at http://localhost:${PORT}`),
    ),
  )
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
