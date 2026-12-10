/**
 * Zed AI platform adapter.
 *
 * Zed surfaces AI context via `.zed/ai-assistant.md` plus a `.zed/skills/`
 * subtree. Auto-steering by glob is expressed via inline "When working on"
 * headings since Zed does not natively gate on globs today.
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const zedAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map