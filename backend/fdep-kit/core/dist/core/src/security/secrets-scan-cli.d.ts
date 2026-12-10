#!/usr/bin/env node
/**
 * CLI entry for the secrets scanner.
 *
 *   npm run scan:secrets                         # scans process.cwd()
 *   npm run scan:secrets -- src lib              # scans only the given paths
 *   npm run scan:secrets -- --intention file.yml # structured scan of one
 *                                                  intention YAML / JSON file
 *
 * Prints file-tree findings as:
 *     <path>:<line>: [<rule>] <snippet>
 *
 * Prints intention findings as:
 *     <path>:<line?>:<field>: [<pattern>] <snippet>
 *
 * Exits 1 if any findings are reported, 0 otherwise.
 */
export {};
//# sourceMappingURL=secrets-scan-cli.d.ts.map