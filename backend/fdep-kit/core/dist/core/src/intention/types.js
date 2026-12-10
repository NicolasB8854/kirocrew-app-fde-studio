/**
 * Intention model — types mirroring `schemas/intention.schema.json`.
 *
 * An intention is a schema-validated YAML or JSON document describing a
 * customer's observable state: AI Maturity Model (AIM) scores, industry,
 * cloud posture, regulatory context, production AI inventory, team shape,
 * and engagement goals. It is the sole input to resolution in the
 * intention-driven delivery system (design.md §Components — Intention Model).
 *
 * These types are the TypeScript contract for the schema; the authoritative
 * shape is the JSON schema. Keep them in sync.
 */
/** The closed set of industries treated as regulated by default. */
export const REGULATED_INDUSTRIES = [
    "financial-services",
    "healthcare",
    "public-sector",
];
/** Thrown when an intention file fails schema validation. */
export class IntentionValidationError extends Error {
    diagnostics;
    constructor(message, diagnostics) {
        super(message);
        this.diagnostics = diagnostics;
        this.name = "IntentionValidationError";
    }
}
/**
 * Return `true` when `industry` should cause `regulated` to be inferred as
 * `true`. Pure; no I/O. The inference is applied only when `regulated` is
 * unset on the loaded intention.
 */
export function isRegulatedIndustry(industry) {
    if (!industry)
        return false;
    return REGULATED_INDUSTRIES.includes(industry);
}
//# sourceMappingURL=types.js.map