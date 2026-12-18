import express from "express";
import cors from "cors";
import machinesRouter from "./routes/machines.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/machines", machinesRouter);

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
