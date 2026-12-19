import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import machinesRouter from "./routes/machines.js";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET .env-ல் இல்லை");
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/uploads", express.static("uploads"));
app.use("/api/machines", machinesRouter);

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));