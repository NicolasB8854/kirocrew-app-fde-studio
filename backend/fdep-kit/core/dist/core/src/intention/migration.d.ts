/**
 * Intention migration shim — `loadIntakeAsIntention`.
 *
 * Reads a legacy `customer-intake.yaml` (as used by the intake-driven
 * pipeline) and returns a schema-valid `Intention`. The shim keeps
 * existing engagements functional during the pivot. Known mappings:
 *
 *   intake.customer                → intention.customer
 *   intake.industry                → intention.industry
 *   intake.intent (array | csv)    → intention.goals
 *   intake.aimTierEstimate         → intention.aim.overall
 *   intake.cloud (single string)   → intention.cloud.primary
 *   intake.multicloud (boolean)    → intention.cloud.multicloud
 *   intake.regulated               → intention.regulated
 *   intake.productionAiSystems     → intention.production.aiSystems
 *   intake.developerCount          → intention.production.developerCount
 *   intake.teamSize                → intention.team.size
 *   intake.primaryAgenticPlatforms → intention.team.primaryAgenticPlatforms
 *   intake.notes                   → intention.notes
 *
 * Unknown fields are dropped silently — they don't break the migrated
 * intention but can't drive the resolver either.
 */
import type { Intention } from "./types.js";
/**
 * Load a legacy intake YAML/JSON and return an `Intention`.
 */
export declare function loadIntakeAsIntention(path: string, schemasDir: string): Intention;
//# sourceMappingURL=migration.d.ts.map