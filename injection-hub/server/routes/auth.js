import { Router } from "express";
import jwt from "jsonwebtoken";
import { sendOtpSms } from "../services/sms.js";

const router = Router();
const otpStore = new Map(); // phone -> { otp, role, expires, tries }
const lastSent = new Map(); // phone -> time (spam தடுக்க)

router.post("/send-otp", async (req, res) => {
  const { phone, role } = req.body;
  if (!/^[6-9]\d{9}$/.test(phone || "")) {
    return res.status(400).json({ message: "சரியான மொபைல் நம்பர் கொடுங்கள்" });
  }
  if (Date.now() - (lastSent.get(phone) || 0) < 30 * 1000) {
    return res.status(429).json({ message: "30 வினாடி கழித்து மீண்டும் முயற்சிக்கவும்" });
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(phone, {
    otp,
    role: role === "seller" ? "seller" : "buyer",
    expires: Date.now() + 5 * 60 * 1000,
    tries: 0,
  });
  lastSent.set(phone, Date.now());

  try {
    await sendOtpSms(phone, otp);
  } catch (err) {
    console.error(err.message);
    return res.status(502).json({ message: "OTP அனுப்ப முடியவில்லை, மீண்டும் முயற்சிக்கவும்" });
  }
  res.json({ message: "OTP sent" });
});

router.post("/verify-otp", (req, res) => {
  const { phone, otp } = req.body;
  const rec = otpStore.get(phone);

  if (!rec || rec.expires < Date.now()) {
    return res.status(400).json({ message: "OTP காலாவதி ஆகிவிட்டது, மீண்டும் அனுப்பவும்" });
  }
  rec.tries += 1;
  if (rec.tries > 5) {
    otpStore.delete(phone);
    return res.status(429).json({ message: "அதிக தவறான முயற்சிகள். புதிய OTP கேளுங்கள்" });
  }
  if (rec.otp !== otp) {
    return res.status(400).json({ message: "தவறான OTP" });
  }

  otpStore.delete(phone);
  const token = jwt.sign({ phone, role: rec.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});

export default router;