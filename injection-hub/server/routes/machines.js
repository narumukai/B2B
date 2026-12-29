import { Router } from "express";
import { machines as seed } from "../data/machines.js";
import { loadUploads, addUpload, updateUpload, removeUpload } from "../data/store.js";
import { saveMedia, deleteMedia } from "../services/media.js";
import { requireAuth } from "../middleware/auth.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fuzzyMatch } from "../utils/fuzzy.js";

const router = Router();
const uploadDir = path.join(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) =>
      cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 50 * 1024 * 1024, files: 8 }, // 50 MB per file
  fileFilter: (req, file, cb) => {
    const ok =
      (file.fieldname === "photos" && file.mimetype.startsWith("image/")) ||
      (file.fieldname === "videos" && file.mimetype.startsWith("video/"));
    cb(ok ? null : new Error("தவறான file வகை"), ok);
  },
});

const uploadFiles = upload.fields([
  { name: "photos", maxCount: 5 },
  { name: "videos", maxCount: 3 },
]);

const allMachines = async () => [...seed, ...(await loadUploads())];

// async route-ல் error வந்தால் server நிற்காமல் 500 அனுப்பும்
const safe = (handler) => (req, res, next) => handler(req, res, next).catch(next);

// status இல்லாத பழைய/seed machines approved ஆகக் கருதப்படும்
const isApproved = (m) => (m.status ?? "approved") === "approved";

// seller விவரங்களை public response-இல் மறைக்க
const publicView = ({
  sellerPhone, sellerType, gstNumber, panNumber,
  panName, panDob, panConsent, panConsentAt, pincode, ...rest
}) => rest;

const GST_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;

// Admin மட்டும்: .env-இல் ADMIN_KEY
const requireAdmin = (req, res, next) => {
  const key = req.headers["x-admin-key"];
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ message: "Admin மட்டும்" });
  }
  next();
};

// GET /api/machines?q=haitian&brand=&minTon=100&maxTon=300  (PUBLIC – approved மட்டும்)
router.get("/", safe(async (req, res) => {
  const { q, brand, minTon, maxTon, state } = req.query;
  let list = (await allMachines()).filter(isApproved);

  if (q) {
    list = list.filter((m) =>
      fuzzyMatch(String(q), [m.title, m.brand, m.model].filter(Boolean).join(" "))
    );
  }
  if (brand) list = list.filter((m) => fuzzyMatch(String(brand), m.brand || ""));
  if (minTon) list = list.filter((m) => m.tonnage >= Number(minTon));
  if (maxTon) list = list.filter((m) => m.tonnage <= Number(maxTon));
  if (state) list = list.filter((m) => m.state === state);

  res.json(list.map(publicView));
}));

// Admin: pending list  (/:id-க்கு முன்னால் இருக்க வேண்டும்)
router.get("/pending", requireAdmin, safe(async (req, res) => {
  res.json((await loadUploads()).filter((m) => m.status === "pending"));
}));

// PUBLIC – ஒரு machine (approved மட்டும்)
router.get("/:id", safe(async (req, res) => {
  const machine = (await allMachines()).find((m) => m.id === Number(req.params.id));
  if (!machine || !isApproved(machine)) {
    return res.status(404).json({ message: "Machine not found" });
  }
  res.json(publicView(machine));
}));

router.post("/", requireAuth, (req, res) => {
  uploadFiles(req, res, async (err) => {
    const photos = req.files?.photos || [];
    const videos = req.files?.videos || [];
    const cleanup = () => [...photos, ...videos].forEach((f) => fs.unlink(f.path, () => { }));

    if (err) {
      cleanup();
      return res.status(400).json({ message: err.message });
    }

    // multipart-ல specs string-ஆ வரும்
    let specs;
    try { specs = JSON.parse(req.body.specs); } catch { specs = null; }
    const { title } = req.body;

    if (!title || !specs || typeof specs !== "object" || Object.keys(specs).length < 3) {
      cleanup();
      return res.status(400).json({ message: "Spec விவரம் போதவில்லை" });
    }
    if (photos.length === 0) {
      cleanup();
      return res.status(400).json({ message: "குறைந்தது 1 photo தேவை" });
    }
    if (photos.some((f) => f.size > 5 * 1024 * 1024)) {
      cleanup();
      return res.status(400).json({ message: "Each photo must be 5 MB or smaller" });
    }
    if (videos.length !== 3) {
      cleanup();
      return res.status(400).json({ message: "Please upload all 3 unit videos" });
    }

    const sellerType = String(req.body.sellerType || "");
    const gstNumber = String(req.body.gstNumber || "").trim().toUpperCase();
    const panNumber = String(req.body.panNumber || "").trim().toUpperCase();
    const hasGst = sellerType !== "individual" && GST_PATTERN.test(gstNumber);
    const hasPan = sellerType !== "company" && PAN_PATTERN.test(panNumber);

    if (!["company", "individual", "broker"].includes(sellerType) || !(hasGst || hasPan)) {
      cleanup();
      return res.status(400).json({ message: "Valid seller type and GST/PAN are required" });
    }
    const panName = String(req.body.panName || "").trim().slice(0, 100);
    const panDob = String(req.body.panDob || "");
    const panConsent = req.body.panConsent === "true";

    if (hasPan && !(panName && /^\d{4}-\d{2}-\d{2}$/.test(panDob) && panConsent)) {
      cleanup();
      return res.status(400).json({ message: "Name, date of birth and consent are required for PAN" });
    }
    //const tonnage = parseInt(specs["Clamping Force"] || specs["Machine"], 10) || undefined;
    const brand = String(req.body.brand || specs["Make"] || "").trim().slice(0, 60);
    const model = String(req.body.model || specs["Model"] || "").trim().slice(0, 60);
    const tonnage = Number(req.body.tonnage) || undefined;
    const year = Number(req.body.year) || undefined;
    const price = Number(req.body.price) || undefined;
    const city = String(req.body.city || "").trim().slice(0, 80);
    const state = String(req.body.state || "").trim().slice(0, 60);
    const pincode = String(req.body.pincode || "").trim();

    if (!city || !state || !/^[1-9]\d{5}$/.test(pincode)) {
      cleanup();
      return res.status(400).json({ message: "Machine location (PIN code) is required" });
    }
    const condition = String(req.body.condition || "").slice(0, 30);

    const saved = [];
    try {
      // ஒவ்வொன்றாக upload; தோல்வியானால் ஏற்கனவே ஏறியவற்றை நீக்கும்
      for (const f of [...photos, ...videos]) saved.push(await saveMedia(f));

      const machine = {
        id: Date.now(),
        title: String(title).slice(0, 150),
        specs,
        brand,
        model,
        tonnage,
        city,
        state,
        pincode,
        condition,
        photos: saved.slice(0, photos.length),
        videos: saved.slice(photos.length),
        sellerPhone: req.user.phone,
        sellerType,
        gstNumber: hasGst ? gstNumber : undefined,
        panNumber: hasPan ? panNumber : undefined,
        panName: hasPan ? panName : undefined,
        panDob: hasPan ? panDob : undefined,
        panConsent: hasPan ? true : undefined,
        panConsentAt: hasPan ? new Date().toISOString() : undefined,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      await addUpload(machine);
      res.status(201).json(publicView(machine));
    } catch (e) {
      console.error("Upload failed:", e.message);
      await Promise.all(saved.map(deleteMedia));
      cleanup();
      res.status(500).json({ message: "Upload failed, please try again" });
    }
  });
});

// Buyer "Contact seller" – login தேவை, seller contact தரும்
router.post("/:id/view", requireAuth, safe(async (req, res) => {
  const machine = (await allMachines()).find((m) => m.id === Number(req.params.id));
  if (!machine || !isApproved(machine)) {
    return res.status(404).json({ message: "Machine not found" });
  }
  console.log(`View: machine ${machine.id} by ${req.user.phone}`);
  const phone = machine.sellerPhone || process.env.CONTACT_PHONE;
  if (!phone) return res.status(404).json({ message: "Contact இல்லை" });
  res.json({ contact: { phone } });
}));

// Admin approve
router.patch("/:id/approve", requireAdmin, safe(async (req, res) => {
  const id = Number(req.params.id);
  const machine = (await loadUploads()).find((m) => m.id === id);
  if (!machine) return res.status(404).json({ message: "Machine not found" });
  const changes = { status: "approved", sellerVerified: req.body?.verified === true };
  await updateUpload(id, changes);
  res.json(publicView({ ...machine, ...changes }));
}));

// Admin delete
router.delete("/:id", requireAdmin, safe(async (req, res) => {
  const id = Number(req.params.id);
  const machine = (await loadUploads()).find((m) => m.id === id);
  if (!machine) return res.status(404).json({ message: "Machine not found" });

  await removeUpload(id);
  await Promise.all([...(machine.photos || []), ...(machine.videos || [])].map(deleteMedia));
  res.json({ ok: true });
}));

export default router;
