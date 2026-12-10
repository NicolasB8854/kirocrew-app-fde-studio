# App Store listing request (draft)

The official catalog is maintainer-curated: open an issue with the
[App Store listing request template](https://github.com/kirodotdev/KiroCrew/issues/new?template=app-store-listing.yml)
on kirodotdev/KiroCrew and paste the fields below. The repository must be
**public** first; the store clones it and serves its art through the git blob
proxy.

## Fields

| Field | Value |
|---|---|
| Git source | `https://github.com/NicolasB8854/kirocrew-app-fde-studio` |
| Ref to pin | tag `v0.2.0` (create it after merging the release PR) |
| App name | `fde-studio` |
| Display name | FDE Studio |
| Summary | A visual front end for the AWS FDE Delivery Kit and AI-DLC: describe a customer in one sentence, see which programs and industry lens activate, render the governed harness into any project folder, answer AI-DLC's questions in place and drive each delivery step in a project-scoped chat. |
| Category | Developer Tools (tags include `developer-tools`) |
| Tags | fde, aidlc, aws, bedrock, agentcore, developer-tools, workflows |
| Author | NicolasB8854 |
| Licence | MIT-0 (bundled FDE Delivery Kit: MIT-0, © Amazon.com, Inc. or its affiliates) |
| Platforms | macOS, Linux; Node.js 22+ on the gateway machine |
| Min Kiro Crew | 0.14.0 |

## Review checklist (publishing guide, section 14)

- [x] `app.json` validates: kebab-case name, semver version, required fields set
- [x] No `..` or absolute paths in `skills`, `ui.entry`, `backend.entryPoint`
- [x] Permissions minimal and used: `/apps/fde-studio/api` (own backend), `/api/chat/slots` (project-scoped session per delivery step); no network, cron, spawn or events
- [x] Icon committed, square, opaque, 512x512 (`assets/icon.png`)
- [x] Screenshots (3) and hero art (16:9 and 25:6) committed
- [x] Description is plain text and reads well truncated
- [x] Tags lowercase; `developer-tools` lands it in Developer Tools
- [x] UI bundle built and committed (`ui/dist/index.mjs`)
- [x] Skill `skills/fde-engagement/SKILL.md` has frontmatter; no agents shipped
- [x] No install script (`setup` not used); the gateway installs `backend/` npm deps
- [x] No `onUninstall` needed: nothing is created outside the app's own folder except the engagement files the user asks for in their own project folders
- [x] README explains what the app does and how to use it
- [x] The backend starts no command running user-writable content (it only reads and writes files through Node's fs API and the kit's library)
- [x] Installs and enables cleanly from a local clone (tested on Kiro Crew 0.14.2, macOS)

## Before submitting

1. Make the repository public (GitHub → Settings → General → Danger Zone → Change visibility).
2. Tag the release: `git tag v0.2.0 && git push origin v0.2.0`.
3. Open the listing request issue with the fields above.

## Notes for reviewers

- `backend/fdep-kit/` is a vendored, unmodified runtime copy of
  aws-samples/sample-fdep-mcp-server at commit `d14d4b0` (MIT-0), rebuilt by
  `scripts/vendor-kit.sh`. `THIRD_PARTY_NOTICES.md` lists it and the npm
  dependencies.
- The backend binds 127.0.0.1, verifies the gateway's HMAC proxy signature on
  every `/api/*` request, and refuses folders outside the home directory, the
  home directory itself, credential folders and the Kiro Crew data home.
- The `fde-kit` MCP server is started through `backend/mcp_launch.py`, a
  stdlib-only shim, so its path is anchored to the installed app.
