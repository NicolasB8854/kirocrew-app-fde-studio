/**
 * Resolver — evaluates activation predicates against an intention and
 * applies matching lens overlays to active programs, producing a
 * deterministic ResolvedGraph.
 *
 * The resolver is a pure function modulo `generatedAt`. Two calls with
 * the same `(intention, programs, lenses)` produce element-by-element
 * equal `activePrograms`, `activeLenses`, and `diagnostics` arrays
 * (correctness property P1). The result is also independent of input
 * ordering (P2) and of any downstream target list (P4). Lens composition
 * is conservative: with no matching lens, effective == base (P6).
 *
 * See design.md §Algorithmic Pseudocode — resolve() for the formal
 * specification, preconditions, postconditions, and loop invariants.
 */
import type { ResolveInput, ResolvedGraph } from "./types.js";
export declare function resolve(input: ResolveInput): ResolvedGraph;
export type { ResolvedGraph, ResolveInput } from "./types.js";
//# sourceMappingURL=index.d.ts.map