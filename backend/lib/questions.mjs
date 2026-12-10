/**
 * AI-DLC question files.
 *
 * AI-DLC (v1 rules, as the FDE kit installs them) never asks questions in the
 * chat: it writes them into markdown files under aidlc-docs/ and waits until
 * every `[Answer]:` tag is filled in (common/question-format-guide.md). Each
 * question looks like:
 *
 *   ## Question 3
 *   Is this a new project or existing codebase?
 *
 *   A) New project (greenfield)
 *
 *   B) Existing codebase (brownfield)
 *
 *   X) Other (please describe after [Answer]: tag below)
 *
 *   [Answer]:
 *
 * Studio reads these files, and writes only what the person would type by
 * hand: the text after an `[Answer]:` tag. Every other byte of the file is
 * kept, and a write is refused when the file changed since it was read.
 */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const ANSWER_RE = /^(\s*(?:[-*]\s*)?\**\[Answer\]\**:\**)(.*)$/;
const OPTION_RE = /^\s*(?:[-*]\s*)?\**([A-Z])\)\**\s+(.+?)\s*$/;
const HEADING_RE = /^#{2,6}\s+(.+?)\s*$/;
const MAX_FILES = 200;
const MAX_FILE_BYTES = 512_000;
const MAX_ANSWER = 4000;

export class QuestionError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function sha(text) {
  return createHash("sha256").update(text).digest("hex");
}

function walkMarkdown(root) {
  const out = [];
  if (!existsSync(root)) return out;
  const stack = [root];
  while (stack.length && out.length < MAX_FILES) {
    const cur = stack.pop();
    let entries;
    try {
      entries = readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const full = join(cur, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile() && e.name.toLowerCase().endsWith(".md")) out.push(full);
    }
  }
  return out;
}

/** Strip markdown emphasis so option labels and titles read as plain text. */
function plain(s) {
  return s.replace(/\*\*|__|`/g, "").trim();
}

/**
 * Parse one file. Each `[Answer]:` tag is one question; its title is the
 * nearest heading above it, its text the prose between that heading and the
 * first option, and its options the `A) ...` lines in between.
 */
export function parseQuestions(text) {
  const lines = text.split("\n");
  const questions = [];
  let heading = null;
  let block = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const h = line.match(HEADING_RE);
    if (h) {
      heading = plain(h[1]);
      block = [];
      continue;
    }
    const a = line.match(ANSWER_RE);
    if (!a) {
      block.push(line);
      continue;
    }
    const options = [];
    const prose = [];
    for (const b of block) {
      const o = b.match(OPTION_RE);
      if (o) options.push({ key: o[1], label: plain(o[2]) });
      else if (b.trim() && options.length === 0) prose.push(plain(b));
    }
    const answer = a[2].trim();
    questions.push({
      index: questions.length,
      line: i,
      title: heading ?? `Question ${questions.length + 1}`,
      text: prose.join(" ").slice(0, 2000),
      options,
      answer,
      answered: answer.length > 0,
    });
    block = [];
  }
  return questions;
}

/** Every question file under aidlc-docs/, with its open count. */
export function scan(dir) {
  const root = join(dir, "aidlc-docs");
  const files = [];
  for (const full of walkMarkdown(root)) {
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.size > MAX_FILE_BYTES) continue;
    const text = readFileSync(full, "utf-8");
    if (!text.includes("[Answer]")) continue;
    const questions = parseQuestions(text);
    if (questions.length === 0) continue;
    const open = questions.filter((q) => !q.answered).length;
    files.push({
      path: relative(dir, full).split(sep).join("/"),
      sha: sha(text),
      modified: st.mtime.toISOString(),
      total: questions.length,
      open,
      questions,
    });
  }
  // Files still waiting on the person first, newest first within each group.
  files.sort((a, b) => Number(b.open > 0) - Number(a.open > 0) || b.modified.localeCompare(a.modified));
  return { open: files.reduce((n, f) => n + f.open, 0), files };
}

/** Collapse an answer to the single line the `[Answer]:` tag holds. */
function cleanAnswer(value) {
  if (typeof value !== "string") throw new QuestionError("bad_answer", "Answers must be text");
  const one = value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  if (one.length > MAX_ANSWER) throw new QuestionError("bad_answer", "Answer too long");
  return one;
}

/**
 * Write answers into one question file.
 *
 * @param {string} dir      engagement folder (already path-checked)
 * @param {string} file     path relative to dir, must be inside aidlc-docs/
 * @param {string} expected sha256 of the file as the person saw it
 * @param {Record<string,string>} answers  question index -> answer text
 */
export function writeAnswers(dir, file, expected, answers) {
  if (typeof file !== "string" || !file.startsWith("aidlc-docs/") || !file.endsWith(".md")) {
    throw new QuestionError("bad_file", "Only question files under aidlc-docs/ can be answered");
  }
  const root = resolve(dir, "aidlc-docs");
  const full = resolve(dir, file);
  if (!full.startsWith(root + sep)) throw new QuestionError("bad_file", "Path escapes aidlc-docs/");
  if (!existsSync(full)) throw new QuestionError("not_found", "Question file not found");
  const text = readFileSync(full, "utf-8");
  if (sha(text) !== expected) {
    throw new QuestionError("file_changed", "The file changed since you opened it. Reload and answer again.");
  }
  const questions = parseQuestions(text);
  const lines = text.split("\n");
  let changed = 0;
  for (const [k, v] of Object.entries(answers ?? {})) {
    const q = questions[Number(k)];
    if (!q) throw new QuestionError("bad_answer", `No question ${k} in this file`);
    const value = cleanAnswer(v);
    const m = lines[q.line].match(ANSWER_RE);
    const next = value ? `${m[1]} ${value}` : m[1];
    if (next !== lines[q.line]) {
      lines[q.line] = next;
      changed++;
    }
  }
  if (changed === 0) return { changed: 0, sha: expected };
  const out = lines.join("\n");
  const tmp = `${full}.fde-studio.${process.pid}.tmp`;
  writeFileSync(tmp, out, { mode: statSync(full).mode });
  renameSync(tmp, full);
  return { changed, sha: sha(out) };
}
