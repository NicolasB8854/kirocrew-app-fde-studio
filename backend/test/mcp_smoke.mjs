#!/usr/bin/env node
/**
 * MCP smoke test: start the fde-kit server through backend/mcp_launch.py from an
 * unrelated working directory (as a Kiro Crew session would), list its tools and
 * call fde_list_programs.
 *
 * Usage: node backend/test/mcp_smoke.mjs [path/to/mcp_launch.py]
 */
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const launch = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "mcp_launch.py");
const child = spawn("python3", [launch], { cwd: tmpdir(), stdio: ["pipe", "pipe", "inherit"] });

let buf = "";
const waiters = new Map();
child.stdout.on("data", (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    waiters.get(msg.id)?.(msg);
  }
});

let id = 0;
function rpc(method, params) {
  const n = ++id;
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: n, method, params }) + "\n");
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timeout on ${method}`)), 15000);
    waiters.set(n, (m) => {
      clearTimeout(t);
      m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    });
  });
}

try {
  await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "smoke", version: "0" } });
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  const tools = await rpc("tools/list", {});
  console.log(`tools: ${tools.tools.map((t) => t.name).join(", ")}`);
  const res = await rpc("tools/call", { name: "fde_list_programs", arguments: {} });
  const programs = JSON.parse(res.content[0].text).programs;
  console.log(`programs: ${programs.length}`);
  if (tools.tools.length < 12 || programs.length !== 9) throw new Error("unexpected tool or program count");
  console.log("MCP smoke OK");
  child.kill();
  process.exit(0);
} catch (e) {
  console.error(`MCP smoke FAILED: ${e.message}`);
  child.kill();
  process.exit(1);
}
