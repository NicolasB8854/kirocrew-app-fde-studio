/**
 * FDE Studio's own registry: which folders hold an engagement the user
 * created or imported here. The engagement's real state stays in the folder
 * (state/, .kiro/, aidlc-docs/); this file only remembers where to look.
 */

import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

export function dataDir() {
  const appName = process.env.KIROCREW_APP_NAME || "fde-studio";
  const override = process.env.FDE_STUDIO_DATA_DIR;
  if (override && override.trim()) return override;
  const crewHome = process.env.KIROCREW_HOME?.trim() || join(homedir(), ".kiro", "crew");
  return join(crewHome, "apps", appName, "data");
}

function registryPath() {
  return join(dataDir(), "engagements.json");
}

export function load() {
  const p = registryPath();
  if (!existsSync(p)) return [];
  try {
    const parsed = JSON.parse(readFileSync(p, "utf-8"));
    return Array.isArray(parsed.engagements) ? parsed.engagements : [];
  } catch {
    return [];
  }
}

function save(list) {
  const p = registryPath();
  mkdirSync(dirname(p), { recursive: true, mode: 0o700 });
  const tmp = `${p}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ version: 1, engagements: list }, null, 2), { mode: 0o600 });
  renameSync(tmp, p);
}

export function get(id) {
  return load().find((e) => e.id === id) ?? null;
}

export function findByDir(dir) {
  return load().find((e) => e.dir === dir) ?? null;
}

/** Register a folder, or refresh the existing entry for it. */
export function upsert(dir, fields = {}) {
  const list = load();
  const now = new Date().toISOString();
  const existing = list.find((e) => e.dir === dir);
  if (existing) {
    Object.assign(existing, fields, { updatedAt: now });
    save(list);
    return existing;
  }
  const entry = { id: randomUUID().slice(0, 8), dir, createdAt: now, updatedAt: now, ...fields };
  list.push(entry);
  save(list);
  return entry;
}

/** Forget a folder. Its files are never touched. */
export function remove(id) {
  const list = load();
  const next = list.filter((e) => e.id !== id);
  if (next.length === list.length) return false;
  save(next);
  return true;
}
