# FDE Studio for Kiro Crew

A visual front end for the [AWS FDE Delivery Kit](https://github.com/aws-samples/sample-fdep-mcp-server)
and AI-DLC, inside Kiro Crew. It takes the workshop motion (one sentence in, a
governed engagement harness out, then Inception → Construction → Operations) and
makes it repeatable for **any project folder**, with every engagement in one place.

## What it does

| | |
|---|---|
| **New engagement** | Pick a folder, describe the customer in one or two sentences, set industry, regulated, tier and goals. The kit's resolver runs live on every change, so you see which of the 9 programs and which industry lens activate, with the matched rule for each and the programs that stay dark. |
| **Render** | One click runs `fde_init_workspace → fde_load_intention → fde_resolve → fde_render` into the folder: `.kiro/steering`, `.kiro/skills`, `state/`, `.fde-manifest.json`. An existing project `README.md` is kept; the kit's README goes to `FDE-README.md`. |
| **Engagements** | Every registered folder with industry, lens, active programs, AI-DLC phase (from `aidlc-docs/`) and exit-criteria progress. |
| **Delivery steps** | Read from the rendered skills (`/facilitate-working`, `/design-agent`, `/aidlc-inception`, `/build-app`, `/rai-review`, `/map-blast-radius`, `/aidlc-operations`, …). **Run in chat** opens a Kiro Crew chat scoped to the engagement folder with the step's prompt staged; you press Send. |
| **Waiting on you** | AI-DLC never asks in the chat; it writes question files under `aidlc-docs/` and waits for every `[Answer]:` tag. Studio lists the open ones as forms (options as radio buttons, "Other" with free text), writes only the text after each `[Answer]:` tag, refuses if AI-DLC changed the file meanwhile, and stages a "continue" prompt in the session that asked. The sidebar badge counts open questions across all engagements. |
| **AI-DLC progress** | Phase, current stage from `aidlc-state.md`, and the latest `audit.md` entries. Stage approvals ("Request Changes" / "Approve & Continue") stay in the chat. |
| **Decision log** | `state/history.jsonl` as a timeline. |
| **MCP tools for every agent** | The app registers the kit as the `fde-kit` MCP server, so any Kiro Crew session can call `fde_*` tools without editing `mcp.json`. The `fde-engagement` skill tells agents how to use them. |

FDE Studio never commits, pushes or approves anything. AI-DLC stage approvals stop in the chat, as in the workshop; the only file it edits on your behalf is the answer text after `[Answer]:` tags you fill in on the page.

![New engagement](assets/screenshots/new-engagement.png)
![Waiting on you](assets/screenshots/waiting-on-you.png)

## Install

Requirements: Kiro Crew 0.14 or newer, Node.js 22+ on the gateway machine, macOS or Linux.

```bash
git clone https://github.com/NicolasB8854/kirocrew-app-fde-studio.git
kirocrew app install ./kirocrew-app-fde-studio
kirocrew app enable fde-studio
```

Or in the dashboard: **Apps → Discover → Sources (gear) → Install from path**. Grant trust to this app when asked.

### Executable code and trust

FDE Studio runs code of its own, so Kiro Crew treats it as a third-party app with executable surface:

- a **Node.js backend** (`backend/server.mjs`), spawned by the gateway, bound to 127.0.0.1 and reached only through the gateway's signed reverse proxy;
- a **stdio MCP server** (`fde-kit`), started through `backend/mcp_launch.py` (stdlib-only Python) which execs the vendored kit's `bin/fdep-mcp.mjs` with Node.js.

There are no install, lifecycle or uninstall scripts. Third-party execution is off by default: enabling the app shows a consent dialog that trusts **this app only**. Without that grant (or `agent.apps_allow_third_party: true` in `config.json`, which trusts every third-party app) the install reports `app_execution_denied`.
The gateway runs `npm install --production` in `backend/` before the first start; the UI ships prebuilt in `ui/dist/`.

Update after a `git pull`: `kirocrew app update fde-studio --source ./kirocrew-app-fde-studio`.

## Layout

```
app.json                  manifest (backend, page, fde-kit MCP server, skill)
backend/server.mjs        Node backend behind the gateway reverse proxy (HMAC-verified)
backend/lib/              kit bridge, engagement reader, registry, path policy
backend/fdep-kit/         vendored FDE Delivery Kit runtime (MIT-0)
backend/test/             node:test suite
ui/src/                   React page (host provides React and the App SDK)
ui/dist/index.mjs         built page bundle (committed)
skills/fde-engagement/    agent skill for the fde-kit tools
scripts/vendor-kit.sh     refresh backend/fdep-kit from upstream
```

## Develop

```bash
cd backend && npm install && npm test        # 16 backend tests
npm run smoke:mcp                            # fde-kit MCP handshake from an unrelated cwd
cd ui && npm install && npm run check        # typecheck + vitest + build
```

Refresh the vendored kit: `scripts/vendor-kit.sh <git-ref>`, then align
`backend/package.json` dependencies with the versions it prints and bump
`extra.bundledFdeKit` in `app.json`.

## Safety

- Folders must be inside your home directory; the home directory itself, credential
  folders (`~/.ssh`, `~/.aws`, …) and Kiro Crew's data home are refused. Symlinks are
  resolved before the check.
- The backend binds `127.0.0.1` and rejects any request without a valid gateway
  proxy signature.
- Forgetting an engagement only removes it from Studio's registry; the folder is untouched.
- Re-rendering keeps files you edited by hand: the kit writes its version to `.fde-conflict/`.

## Licence

MIT No Attribution. The bundled FDE Delivery Kit is MIT-0, © Amazon.com, Inc. or its affiliates; see `THIRD_PARTY_NOTICES.md`.
