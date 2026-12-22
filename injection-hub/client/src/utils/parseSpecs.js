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

    const idx = line.search(/[:：=]/);
    if (idx === -1) {
      if (!title && !HEADING.test(line)) title = line;
      return;
    }

    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (key && value) specs[key] = value;
  });

  const brand = findSpec(specs, ["make", "brand", "manufacturer"]);
  const model = findSpec(specs, ["model", "model no", "model number"]);

  const rawTon = findSpec(specs, [
    "clamping force", "clamp force", "machine capacity", "tonnage",
  ]).replace(/,/g, "");
  let tonnage = parseFloat(rawTon) || "";
  if (tonnage && /kn/i.test(rawTon)) tonnage = Math.round(tonnage / 9.81);

  if (!title) {
    title =
      [brand, specs["Machine"] || model, tonnage && `${tonnage} Ton`]
        .filter(Boolean)
        .join(" ") || "Injection Moulding Machine";
  }

  return { title, specs, brand, model, tonnage };
}