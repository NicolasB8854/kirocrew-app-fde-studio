/**
 * Session limits — guards against resource exhaustion attacks.
 *
 * Addresses threats:
 *   T14 — runaway agent loop loading thousands of intentions into memory
 *
 * The MCP server holds intentions in a session-scoped Map. Without limits,
 * a malicious or runaway client could exhaust Node.js heap memory.
 */
/**
 * Maximum number of intentions that can be loaded in a single session.
 * Given that a typical engagement loads 1-3 intentions, 50 is generous
 * while still protecting against unbounded growth.
 */
export declare const MAX_INTENTIONS_PER_SESSION = 50;
/**
 * Maximum size of a single intention payload (in characters of JSON).
 * Protects against oversized payloads that could consume disproportionate memory.
 */
export declare const MAX_INTENTION_PAYLOAD_SIZE: number;
export declare class SessionLimitError extends Error {
    constructor(message: string);
}
/**
 * Check whether a new intention can be loaded into the session.
 *
 * @param currentCount - Current number of intentions in the session map
 * @throws SessionLimitError if the limit would be exceeded
 */
export declare function checkIntentionLimit(currentCount: number): void;
/**
 * Validate the size of an intention payload before processing.
 *
 * @param payload - The raw intention input (will be JSON-stringified for size check)
 * @throws SessionLimitError if the payload exceeds the size limit
 */
export declare function checkIntentionPayloadSize(payload: unknown): void;
//# sourceMappingURL=session-limits.d.ts.map