// key பெயர் capital/small, புள்ளி எப்படி இருந்தாலும் கண்டுபிடிக்கும்
function findSpec(specs, names) {
  const norm = (s) => s.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
  for (const name of names) {
    const key = Object.keys(specs).find((k) => norm(k) === name);
    if (key) return specs[key];
  }
  return "";
}

// "Specs", "Machine Specifications" போன்றவை தலைப்பு அல்ல
const HEADING = /^((machine|technical)\s+)*(spec(ification)?s?|details?)\W*$/i;

// ":" இல்லாத வரிகளிலும் கண்டுபிடிக்க வேண்டிய பெயர்கள்
const LABELS = [
  "Machine Capacity", "Clamping Force", "Clamp Force", "Tonnage", "Type",
  "Max. Daylight Opening", "Daylight Opening", "Mould Height", "Mold Height",
  "Tie Bar Distance", "Platen Size", "Screw Diameter", "Shot Weight",
  "Ejector Stroke", "Ejector", "Model Number", "Model No", "Model",
  "Manufacturer", "Make", "Brand", "Year", "Location", "Price",
].sort((a, b) => b.length - a.length); // நீளமான பெயர் முதலில்

const PATTERNS = LABELS.map((label) => ({
  label,
  regex: new RegExp(
    `^${label.replace(/\./g, "\\.?").replace(/ /g, "[\\s-]*")}(?![a-z])`, "i"
  ),
}));

// value-க்கு முன்னால் ஒட்டிக்கொள்ளும் பிரிப்புக் குறியீடுகளை நீக்கும்
const trimSep = (v) => v.replace(/^[\s:：=\-–—.>|~;,\/\\→⇒➔•]+/, "").trim();

// ஒரு வரியை [key, value] ஆகப் பிரிக்கும். முடியாவிட்டால் null
function splitLine(line) {
  // 1. தெரிந்த பெயர்: நடுவில் எந்தக் குறியீடு இருந்தாலும் சரி
  if (!/^brand[\s-]*new/i.test(line)) {
    for (const { label, regex } of PATTERNS) {
      const match = line.match(regex);
      if (!match) continue;
      const rest = line.slice(match[0].length);
      // "Ejector Type: ..." போன்ற நீளமான பெயரை இங்கே பிரிக்காதே
      if (/^\s+[a-z][a-z .]*[:：=]/i.test(rest)) break;
      const value = trimSep(rest);
      if (value) return [label, value];
    }
  }

  // 2. புதிய பெயர் + குறியீடு
  const pair = line.match(
    /^(.+?)(?:\s*(?:->|=>|[:：=|;→⇒➔\t])|(?<=\S)[-–—](?=\s))\s*(.+)$/
  );
  return pair ? [pair[1].trim(), trimSep(pair[2])] : null;
}

export function parseSpecs(text) {
  const clean = text
    .replace(/[\u200b\u2060\ufeff\ufe0f*]/g, "") // மறைந்த characters நீக்கு
    .replace(/\r/g, "");

  let title = "";
  const specs = {};

  clean.split("\n").forEach((raw) => {
    const line = raw
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "") // emoji
      .replace(/[=_~\-]{2,}/g, "") // ===== ----- கோடுகள்
      .replace(/^[\s\-•▪●➤>]+/, "") // bullet
      .trim();
    if (!line) return;

    const pair = splitLine(line);
    if (!pair) {
      if (!title && !HEADING.test(line)) title = line;
      return;
    }

    const [key, value] = pair;
    if (key && value) specs[key] = value;
  });
  for (const key of Object.keys(specs)) {
    if (/^(make|brand|manufacturer)$/i.test(key)) {
      specs[key] = specs[key].charAt(0).toUpperCase() + specs[key].slice(1);
    }
  }

  const brand = findSpec(specs, ["make", "brand", "manufacturer"]);
  const model = findSpec(specs, ["model", "model no", "model number"]);

  const rawTon = findSpec(specs, [
    "clamping force", "clamp force", "machine capacity", "tonnage",
  ]).replace(/,/g, "");
  let tonnage = parseFloat(rawTon) || "";
  if (tonnage && /kn/i.test(rawTon)) tonnage = Math.round(tonnage / 9.81);

  if (!title) {
    title =
      [brand && brand.charAt(0).toUpperCase() + brand.slice(1), specs["Machine"] || model, tonnage && `${tonnage} Ton`]
        .filter(Boolean)
        .join(" ") || "Injection Moulding Machine";
  }

  return { title, specs, brand, model, tonnage };
}