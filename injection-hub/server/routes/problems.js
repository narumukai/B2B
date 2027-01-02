import { Router } from "express";
import { MongoClient } from "mongodb";
import fs from "fs";

const router = Router();
const FILE = "data/problems.json";
const db = process.env.MONGODB_URI &&
  (await new MongoClient(process.env.MONGODB_URI).connect()).db("injectionhub").collection("problems");
const read = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : []);
const save = (list) => fs.writeFileSync(FILE, JSON.stringify(list));
const admin = (req, res, next) =>
  process.env.ADMIN_KEY && req.headers["x-admin-key"] === process.env.ADMIN_KEY ? next() : res.sendStatus(403);

router.post("/", async (req, res) => {
  const { name, phone, message } = req.body;
  if (!name || !/^[6-9]\d{9}$/.test(phone) || !message) return res.sendStatus(400);
  const p = { id: Date.now(), name: String(name).slice(0, 60), phone, message: String(message).slice(0, 500) };
  db ? await db.insertOne({ ...p }) : save([...read(), p]);
  res.sendStatus(201);
});
router.get("/", admin, async (_req, res) =>
  res.json(db ? await db.find().sort({ id: -1 }).toArray() : read().reverse()));
router.delete("/:id", admin, async (req, res) => {
  const id = Number(req.params.id);
  db ? await db.deleteOne({ id }) : save(read().filter((p) => p.id !== id));
  res.sendStatus(200);
});
export default router;