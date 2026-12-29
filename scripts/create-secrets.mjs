// Write the three application secrets with random values, without replacing existing ones.
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const file = process.argv[2];
if (!file) throw new Error("Usage: node scripts/create-secrets.mjs <file>");

const names = ["OWNER_PASSPHRASE", "SESSION_SECRET", "SHARE_TOKEN"];
const lines = names.map((name) => `${name}=${randomBytes(32).toString("base64url")}\n`);
mkdirSync(dirname(file), { recursive: true });
try {
  writeFileSync(file, lines.join(""), { flag: "wx", mode: 0o600 });
  console.log(`Created ${file}. Keep it private and out of Git.`);
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log(`${file} already exists: nothing changed.`);
}
