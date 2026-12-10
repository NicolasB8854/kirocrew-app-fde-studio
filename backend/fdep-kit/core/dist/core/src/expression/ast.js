/**
 * AST type definitions for the FDE `when` expression DSL.
 *
 * The DSL is a restricted subset of JavaScript boolean expressions used in
 * `applicability[].when` on program manifests. The grammar accepts only:
 *
 *   - Top-level identifiers: `intent`, `aimTier`, `intake`
 *   - Member access on identifiers: `intake.industry`, `intake.foo.bar`
 *   - Method calls restricted to `.includes(<literal-or-ident>)`
 *   - Literals: string (single or double quoted), number, boolean, null
 *   - Logical operators: `||`, `&&`, `!`
 *   - Equality operators: `===`, `!==`
 *   - Relational operators: `<`, `<=`, `>`, `>=`
 *   - Parenthesized subexpressions
 *
 * The AST is deliberately narrow: it has no loops, no assignments, no
 * function definitions, and no arbitrary method calls. This keeps
 * evaluation pure and bounded (design §Correctness Properties, Property 6).
 *
 * Every node carries a source `location` (1-indexed line/column of its
 * first token) so the evaluator, printer, and downstream tooling can
 * produce useful diagnostics.
 *
 * Task 3.2 will add an evaluator that walks these nodes; task 3.3 adds a
 * canonical printer. The shape declared here is the stable contract for
 * both.
 */
/** The closed set of allowed top-level identifiers, as a runtime array. */
export const ALLOWED_IDENTIFIERS = [
    'intent',
    'aimTier',
    'intake',
    'industry',
    'regulated',
    'aim',
    'cloud',
    'goals',
    'production',
    'team',
    'workload',
];
//# sourceMappingURL=ast.js.map