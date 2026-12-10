/**
 * Audit logging — structured logging of MCP tool invocations.
 *
 * Addresses architectural gap:
 *   No audit logging of tool calls, file writes, or asset installations.
 *
 * Emits structured JSON log lines to stderr (the standard MCP sideband
 * for server diagnostics). This does NOT interfere with stdio transport
 * which uses stdout for protocol messages.
 */
export interface AuditEntry {
    /** ISO-8601 timestamp */
    ts: string;
    /** Tool name that was invoked */
    tool: string;
    /** Outcome: success or error */
    outcome: "success" | "error";
    /** Duration in milliseconds */
    durationMs: number;
    /** Key parameters (sanitized — no secrets) */
    params?: Record<string, unknown>;
    /** Error message if outcome is "error" */
    error?: string;
    /** Request correlation ID */
    requestId?: string;
}
/**
 * Emit a structured audit log entry to stderr.
 * Safe to call in all environments — silently no-ops when disabled.
 */
export declare function auditLog(entry: AuditEntry): void;
/**
 * Sanitize parameters for audit logging — removes potentially sensitive
 * values and truncates long strings.
 */
export declare function sanitizeParams(params: Record<string, unknown>): Record<string, unknown>;
//# sourceMappingURL=audit.d.ts.map