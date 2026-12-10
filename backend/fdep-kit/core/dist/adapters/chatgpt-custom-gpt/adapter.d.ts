/**
 * ChatGPT Custom GPT platform adapter.
 *
 * Custom GPTs consume a single `instructions.md` plus an `actions/`
 * subtree that OpenAPI-shaped action fragments. This adapter writes
 * file-per-artifact; bundling into a single instructions blob is a
 * downstream build step.
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const chatgptCustomGptAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map