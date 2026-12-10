/**
 * Continue.dev platform adapter.
 *
 * Continue reads rules from `.continue/rules/`. Skills are emitted as
 * markdown bodies that Continue can surface via slash commands (the
 * agent runtime picks them up from the `.continue/` subtree).
 *
 * Output layout:
 *   .continue/rules/<programId>-<steeringId>.md
 *   .continue/skills/<programId>-<skillId>.md
 *   .continue/engagement.md
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const continueAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map