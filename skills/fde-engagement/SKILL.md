---
name: fde-engagement
description: Set up or continue an AWS FDE Delivery Kit engagement (programs, industry lens, AI-DLC) in the current project with the fde-kit MCP tools. Use when the user asks to start an FDE engagement, render the FDE harness, run an FDE delivery step (/facilitate-working-backwards, /design-agent, /aidlc-inception, /build-app, /rai-review, /map-blast-radius, /aidlc-operations), or resume an engagement in a project folder.
---

# FDE engagement in a project

The FDE Studio app bundles the AWS FDE Delivery Kit and exposes it as the `fde-kit`
MCP server. Its tools are deterministic and local: they make no network calls and
need no credentials; they write files into the project folder you name.

The visual way is the **FDE Studio** page (sidebar → Apps → FDE Studio). Prefer
pointing the user there for creating an engagement: it shows the live program
resolution and protects an existing README. Use the steps below when the user
wants it done from chat, or when you are already inside an engagement session.

## Before anything: which folder

Work only in the session's project directory (the `[PROJECT]` line). If there is
none, ask for the folder. Never render into the home directory, `~/.kiro`, or a
folder that holds credentials.

## Start a new engagement

1. If `README.md` exists in the folder and was not written by the kit, copy it
   aside first (`README.md` → keep its content). The kit's `fde_render` overwrites
   `README.md` unconditionally. After rendering, move the kit's file to
   `FDE-README.md` and restore the project's README. Tell the user you did this.
2. `fde_init_workspace({ workspaceDir: <folder> })`
3. Build the intention from what the user said:
   - `schemaVersion: "1"`, `customer` (kebab-case), `updatedAt` (now, ISO-8601)
   - `goals`: from `build`, `aidlc`, `responsible-ai`, `ai-operations`,
     `prototyping`, `resilience`, `gen-ai-rollout`, `other`. A build engagement
     normally has at least `build` and `aidlc`.
   - `industry`: `financial-services`, `healthcare`, `life-sciences`,
     `entertainment`, `public-sector`, `retail`, `manufacturing`, `other`
   - `regulated: true` for regulated customers (this activates Responsible AI and
     AI Operations); `notes`: the user's one-sentence description, verbatim.
   - Optional `aimTierEstimate: 1-5`.
4. `fde_load_intention(intention)` → `intentionId`
5. `fde_resolve({ intentionId })` and show the user which programs activated and
   which lens applied, with the matched rule for each, before you write anything.
6. `fde_render({ intentionId, engagementDir: <folder>, targets: ["kiro"] })`
7. Report the number of files written and any conflicts (`.fde-conflict/`). Suggest
   opening the engagement in FDE Studio to drive the delivery steps.

## Run a delivery step

1. `fde_get_engagement_context({ engagementDir: <folder> })` at the start of the session.
2. Find the step's skill under `.kiro/skills/*/SKILL.md` by its `phrase`
   (for example `/aidlc-inception` is `aws-aidlc-start-inception`). Read it fully
   and follow it.
3. Before writing design or code, read `.fde-manifest.json` and fetch the layer
   references it names with `fde_get_skill({ skillId, file })`. Never generate AWS
   patterns from memory when a reference exists.
4. Stop at every AI-DLC gate, question file and confirmation. Never approve on the
   user's behalf; never fabricate an answer to a question file.
5. When requirements change, call `fde_patch_intention` with a `reason` and the
   `engagementDir`, then `fde_resolve` again: programs can activate mid-engagement.

## Do not

- Do not commit, push or open a PR as part of these steps unless the user asks.
- Do not hand-edit `state/intention.json`, `state/resolution.json` or
  `state/history.jsonl`; change the intention through `fde_patch_intention`.
- Do not mix this kit's AI-DLC with another AI-DLC harness (for example the one AI-DLC
  Studio installs) in the same folder.
