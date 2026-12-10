/**
 * Path policy for folders FDE Studio may read from or render into.
 *
 * A target must be an existing directory inside the user's home, must not be
 * the home directory itself, and must not sit in a location that holds
 * credentials or Kiro Crew's own data home. Paths are compared after
 * resolving symlinks, so a link cannot smuggle a target past the check.
 */

import { realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

export class PathRefused extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const SENSITIVE_HOME_DIRS = [
  ".ssh",
  ".aws",
  ".gnupg",
  ".kube",
  ".docker",
  ".config/gh",
  ".azure",
  ".gcloud",
  "Library/Keychains",
];

function home() {
  return realpathSync(homedir());
}

function isInside(child, parent) {
  const rel = relative(parent, child);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
}

/** Kiro Crew's data home, which must never become an engagement folder. */
function dataHome() {
  const fromEnv = process.env.KIROCREW_HOME;
  const raw = fromEnv && fromEnv.trim() ? fromEnv : join(homedir(), ".kiro", "crew");
  try {
    return realpathSync(raw);
  } catch {
    return resolve(raw);
  }
}

/**
 * Resolve and check a folder. Returns the canonical absolute path or throws
 * PathRefused with a stable code the UI can show.
 */
export function checkFolder(input, { mustExist = true } = {}) {
  if (typeof input !== "string" || !input.trim()) {
    throw new PathRefused("path_required", "Choose a folder");
  }
  let raw = input.trim();
  if (raw === "~" || raw.startsWith("~/")) raw = join(homedir(), raw.slice(1));
  if (!isAbsolute(raw)) throw new PathRefused("not_absolute", "Use an absolute path");

  let real;
  try {
    real = realpathSync(raw);
  } catch {
    if (mustExist) throw new PathRefused("not_found", "That folder does not exist");
    real = resolve(raw);
  }
  if (mustExist) {
    let st;
    try {
      st = statSync(real);
    } catch {
      throw new PathRefused("not_found", "That folder does not exist");
    }
    if (!st.isDirectory()) throw new PathRefused("not_a_directory", "That path is not a folder");
  }

  const h = home();
  if (!isInside(real, h)) throw new PathRefused("outside_home", "Pick a folder inside your home directory");
  if (real === h) throw new PathRefused("home_itself", "Pick a project folder, not your whole home directory");
  for (const d of SENSITIVE_HOME_DIRS) {
    if (isInside(real, join(h, d))) throw new PathRefused("sensitive_path", "That folder holds credentials");
  }
  const dh = dataHome();
  if (isInside(real, dh) || isInside(dh, real)) {
    throw new PathRefused("data_home", "That folder overlaps Kiro Crew's data home");
  }
  return real;
}

/** The parent of a folder, or null at the home boundary. */
export function parentWithinHome(dir) {
  const h = home();
  if (dir === h) return null;
  const parent = resolve(dir, "..");
  return isInside(parent, h) ? parent : null;
}

export function homeDir() {
  return home();
}

export { sep };
