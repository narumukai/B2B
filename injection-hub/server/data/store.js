import fs from "fs";
import { MongoClient } from "mongodb";

// MONGODB_URI இருந்தால் MongoDB; இல்லையென்றால் பழையபடி uploads.json
const FILE = new URL("./uploads.json", import.meta.url);
let collectionPromise;

function collection() {
  if (!process.env.MONGODB_URI) return null;
  collectionPromise ??= new MongoClient(process.env.MONGODB_URI)
    .connect()
    .then((client) => client.db("injectionhub").collection("machines"))
    .catch((err) => { collectionPromise = undefined; throw err; });
  return collectionPromise;
}

function readFile() {
  try { return JSON.parse(fs.readFileSync(FILE, "utf-8")); } catch { return []; }
}
const writeFile = (list) => fs.writeFileSync(FILE, JSON.stringify(list, null, 2));

export async function loadUploads() {
  const col = await collection();
  return col ? col.find({}, { projection: { _id: 0 } }).toArray() : readFile();
}

export async function addUpload(machine) {
  const col = await collection();
  if (col) await col.insertOne({ ...machine });
  else writeFile([...readFile(), machine]);
}

export async function updateUpload(id, changes) {
  const col = await collection();
  if (col) await col.updateOne({ id }, { $set: changes });
  else writeFile(readFile().map((m) => (m.id === id ? { ...m, ...changes } : m)));
}

export async function removeUpload(id) {
  const col = await collection();
  if (col) await col.deleteOne({ id });
  else writeFile(readFile().filter((m) => m.id !== id));
}
