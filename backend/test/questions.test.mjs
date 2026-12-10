import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { QuestionError, parseQuestions, scan, writeAnswers } from "../lib/questions.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const FILE = `# Requirements Clarification Questions

Please answer the following questions.

## Question 1
What is the primary user authentication method?

A) Username and password

B) **Single Sign-On** (SSO)

X) Other (please describe after [Answer]: tag below)

[Answer]: 

## Question 2
Will this be a web or mobile application?

A) Web application

B) Mobile application

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
Anything else?

[Answer]:
`;

function setup() {
  const base = join(HERE, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "q-"));
  mkdirSync(join(dir, "aidlc-docs", "inception", "requirements"), { recursive: true });
  const rel = "aidlc-docs/inception/requirements/requirement-verification-questions.md";
  writeFileSync(join(dir, rel), FILE);
  writeFileSync(join(dir, "aidlc-docs", "aidlc-state.md"), "# AI-DLC State\n- **Current Stage**: INCEPTION - Requirements Analysis\n");
  return { dir, rel };
}

test("parse: titles, prose, options and answers", () => {
  const qs = parseQuestions(FILE);
  assert.equal(qs.length, 3);
  assert.equal(qs[0].title, "Question 1");
  assert.equal(qs[0].text, "What is the primary user authentication method?");
  assert.deepEqual(qs[0].options.map((o) => o.key), ["A", "B", "X"]);
  assert.equal(qs[0].options[1].label, "Single Sign-On (SSO)");
  assert.equal(qs[0].answered, false);
  assert.equal(qs[1].answer, "A");
  assert.equal(qs[2].options.length, 0);
});

test("scan counts open questions", () => {
  const { dir, rel } = setup();
  try {
    const s = scan(dir);
    assert.equal(s.open, 2);
    assert.equal(s.files.length, 1);
    assert.equal(s.files[0].path, rel);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("write answers keeps every other byte", () => {
  const { dir, rel } = setup();
  try {
    const before = scan(dir).files[0];
    const r = writeAnswers(dir, rel, before.sha, { 0: "B", 2: "Needs EU data\nresidency" });
    assert.equal(r.changed, 2);
    const after = readFileSync(join(dir, rel), "utf-8");
    const expected = FILE.replace("A) Username and password\n\nB) **Single Sign-On** (SSO)\n\nX) Other (please describe after [Answer]: tag below)\n\n[Answer]: \n", "A) Username and password\n\nB) **Single Sign-On** (SSO)\n\nX) Other (please describe after [Answer]: tag below)\n\n[Answer]: B\n").replace("Anything else?\n\n[Answer]:\n", "Anything else?\n\n[Answer]: Needs EU data residency\n");
    assert.equal(after, expected);
    assert.equal(scan(dir).open, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("write refuses a stale sha, a path outside aidlc-docs and unknown questions", () => {
  const { dir, rel } = setup();
  try {
    const code = (fn) => {
      try {
        fn();
        return "ok";
      } catch (e) {
        assert.ok(e instanceof QuestionError);
        return e.code;
      }
    };
    assert.equal(code(() => writeAnswers(dir, rel, "0".repeat(64), { 0: "A" })), "file_changed");
    assert.equal(code(() => writeAnswers(dir, "aidlc-docs/../state/x.md", "x", {})), "bad_file");
    assert.equal(code(() => writeAnswers(dir, "README.md", "x", {})), "bad_file");
    const s = scan(dir).files[0].sha;
    assert.equal(code(() => writeAnswers(dir, rel, s, { 9: "A" })), "bad_answer");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
