# Third-party notices

## FDE Delivery Kit (Partner FDE — Delivery Kit)

`backend/fdep-kit/` is a vendored, unmodified runtime copy of
[aws-samples/sample-fdep-mcp-server](https://github.com/aws-samples/sample-fdep-mcp-server),
version 0.5.0, commit `d14d4b057699c18de57c41e4656351f086ec3e60`
(see `backend/fdep-kit/VENDORED.json`).

It contains the compiled core (`core/dist`), the program and lens catalog, the
schemas, the pipelines and the `bin/fdep-mcp.mjs` launcher. TypeScript sources,
tests and documentation of the kit are not included. `scripts/vendor-kit.sh`
rebuilds this copy from upstream.

Licence: MIT No Attribution (`backend/fdep-kit/LICENSE`).
Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.

The kit integrates the AWS Labs
[aidlc-workflows](https://github.com/awslabs/aidlc-workflows) methodology as its
`aws-aidlc` program (MIT No Attribution).

## Runtime npm dependencies (installed by the Kiro Crew gateway, not bundled)

| Package | Version | Licence |
|---|---|---|
| @modelcontextprotocol/sdk | 1.32.2 | MIT |
| ajv | 8.20.0 | MIT |
| ajv-formats | 3.0.1 | MIT |
| handlebars | 4.7.10 | MIT |
| yaml | 2.9.0 | ISC |
