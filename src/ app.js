import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import sweetRoutes from "./routes/sweetRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Sweet Shop API running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/sweets", sweetRoutes);

// Global error handler (basic)
app.use((err, req, res, next) => {
  console.error("Unhandled error", err);
  res.status(500).json({ message: "Something went wrong" });
});

export default app;
