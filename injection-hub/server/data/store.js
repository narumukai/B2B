import fs from "fs";

const FILE = new URL("./uploads.json", import.meta.url);

export function loadUploads() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8"));
  } catch {
    return [];
  }
}

export function saveUploads(list) {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
}