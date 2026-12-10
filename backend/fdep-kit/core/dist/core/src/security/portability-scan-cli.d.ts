#!/usr/bin/env node
/**
 * CLI entry for the content-portability linter.
 *
 * Usage:
 *   portability-scan-cli                              # scans ./programs
 *   portability-scan-cli programs other               # scans each given root as programs
 *   portability-scan-cli --programs programs          # same, explicit flag
 *   portability-scan-cli --lenses lenses              # scans each lens dir under ./lenses
 *   portability-scan-cli --programs programs --lenses lenses
 *
 * Multiple `--programs` and `--lenses` flags are supported; each accepts
 * a directory path.
 *
 * Prints findings as:
 *     <path>:<line>: [<term>] <rule>
 *
 * Exits 1 if any findings are reported, 0 otherwise.
 */
export {};
//# sourceMappingURL=portability-scan-cli.d.ts.map