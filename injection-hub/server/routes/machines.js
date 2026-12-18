import { Router } from "express";
import { machines } from "../data/machines.js";

const router = Router();

// GET /api/machines?brand=Haitian&minTon=100&maxTon=300
router.get("/", (req, res) => {
  const { brand, minTon, maxTon } = req.query;
  let list = machines;
  if (brand) list = list.filter(m => m.brand.toLowerCase() === brand.toLowerCase());
  if (minTon) list = list.filter(m => m.tonnage >= Number(minTon));
  if (maxTon) list = list.filter(m => m.tonnage <= Number(maxTon));
  res.json(list);
});

router.get("/:id", (req, res) => {
  const machine = machines.find(m => m.id === Number(req.params.id));
  if (!machine) return res.status(404).json({ message: "Machine not found" });
  res.json(machine);
});

export default router;
