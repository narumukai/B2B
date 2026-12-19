
export function parseSpecs(text) {
  const clean = text
    .replace(/[\u200b\u2060\ufeff]/g, "") // மறைந்த characters நீக்கு
    .replace(/\r/g, "");

  let title = "";
  const specs = {};

  clean.split("\n").forEach((raw) => {
    // bullet, emoji, * - • நீக்கு
    const line = raw
      .replace(/^[\s*\-•▪●✔✅➤>]+/, "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .trim();
    if (!line) return;

    const idx = line.search(/[:：=]/);

    if (idx === -1) {
      // ":" இல்லாத முதல் வரி = தலைப்பு
      if (!title) title = line;
      return;
    }

    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();

    // "Machine Specifications:" மாதிரி தலைப்பு வரிகளை தவிர்
    if (!key || !value) return;

    specs[key] = value;
  });

  // தலைப்பு இல்லன்னா Make + Machine-ல் இருந்து உருவாக்கு
  if (!title) {
    title = [specs["Make"], specs["Machine"]].filter(Boolean).join(" ") || "Injection Moulding Machine";
  }

  return { title, specs };
}