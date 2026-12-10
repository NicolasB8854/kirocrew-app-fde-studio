/**
 * Resolver types — the ResolvedGraph contract.
 *
 * The resolver takes an Intention plus the loaded program/lens catalog and
 * produces a deterministic graph of active programs, active lenses, their
 * overlay-composed effective artifacts, and diagnostics (design.md
 * §Components — Resolver).
 *
 * All public types are `readonly` so downstream consumers (CLI, MCP server,
 * renderer orchestrator) cannot mutate resolver output. Sort orderings are
 * specified in prose at each field definition and enforced by the resolver
 * implementation and its property tests (P1, P2).
 *
 * The shared catalog types (`Program`, `Lens`, `LensOverlay`,
 * `ActivationBlock`, `ActivationRule`, `ExitCriterion`) mirror the JSON
 * schemas under `schemas/` and are the contract the loader phase is
 * expected to satisfy.
 */
export {};
//# sourceMappingURL=types.js.map