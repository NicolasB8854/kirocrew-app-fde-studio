/**
 * Expression evaluator — sandboxed DSL for `applicability[].when`.
 *
 * Hand-rolled recursive-descent parser → AST → evaluator.
 * No `eval`, no `Function` constructor, no `require`, no dynamic `import`.
 *
 * Grammar (EBNF):
 *   Expr        = LogicalOr
 *   LogicalOr   = LogicalAnd ( "||" LogicalAnd )*
 *   LogicalAnd  = Unary ( "&&" Unary )*
 *   Unary       = "!" Unary | Comparison
 *   Comparison  = Primary ( ( "===" | "!==" | "<" | "<=" | ">" | ">=" ) Primary )?
 *   Primary     = Literal | Identifier Chain | "(" Expr ")"
 *   Chain       = ( "." Ident ( "(" Arg ")" )? )*
 *   Literal     = String | Number | Boolean | Null
 */
import type { ExprNode } from "./ast.js";
export declare class ExpressionSyntaxError extends Error {
    readonly line: number;
    readonly column: number;
    constructor(message: string, line: number, column: number);
}
/**
 * Parse a `when` expression string into an AST.
 * Throws {@link ExpressionSyntaxError} synchronously on invalid input.
 */
export declare function parse(src: string): ExprNode;
/** Context supplied to expression evaluation.
 *
 * Legacy identifiers (`intent`, `aimTier`, `intake`) are preserved so
 * existing program manifests continue to evaluate unchanged.
 *
 * Intention-driven identifiers (`industry`, `regulated`, `aim`, `cloud`,
 * `goals`, `production`, `team`) are added for the intention-driven
 * delivery system. They map directly to top-level keys of the Intention schema
 * (design.md §Activation Predicate Model).
 *
 * All intention-driven fields are optional so a context can be built
 * from a legacy intake or from a full Intention interchangeably. Missing
 * member access propagates `undefined` per the existing evaluator
 * semantics; strict equality never throws.
 */
export interface ExpressionContext {
    intent: string[];
    aimTier?: number | undefined;
    intake: Record<string, unknown>;
    industry?: string | undefined;
    regulated?: boolean | undefined;
    aim?: Record<string, unknown> | undefined;
    cloud?: Record<string, unknown> | undefined;
    goals?: readonly string[] | undefined;
    production?: Record<string, unknown> | undefined;
    team?: Record<string, unknown> | undefined;
    workload?: Record<string, unknown> | undefined;
}
/**
 * Evaluate a parsed AST against a context, returning a boolean.
 *
 * The evaluator is pure: no I/O, no network, no process spawning.
 * It terminates in bounded time because the AST has no loops or recursion
 * constructs — it is a finite tree walked once.
 */
export declare function evaluate(node: ExprNode, ctx: ExpressionContext): boolean;
/**
 * Emit a canonical textual form from an AST.
 * Stable parenthesization and whitespace for round-trip fidelity.
 */
export declare function print(node: ExprNode): string;
//# sourceMappingURL=index.d.ts.map