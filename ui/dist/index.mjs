import { jsx as e, jsxs as r, Fragment as se } from "react/jsx-runtime";
import { useState as p, useCallback as O, useEffect as R, useRef as ae, useMemo as _ } from "react";
import { useChatLauncher as re, useAppApi as te } from "@kirocrew/app-sdk";
import { Btn as b, EmptyState as ne, Input as q, Toggle as ie, PageHeader as de } from "@kirocrew/app-sdk/ui";
const le = "fde-studio", $ = `/apps/${le}/api`;
function E(s) {
  const a = s?.body;
  if (typeof a == "string")
    try {
      const d = JSON.parse(a);
      if (d?.message) return String(d.message);
    } catch {
    }
  return s instanceof Error ? s.message : String(s);
}
function oe(s) {
  const a = s?.body;
  if (typeof a != "string") return null;
  try {
    return JSON.parse(a)?.error ?? null;
  } catch {
    return null;
  }
}
const U = (s) => `?dir=${encodeURIComponent(s)}`;
function ce(s) {
  return {
    catalog: () => s.get(`${$}/catalog`),
    preview: (a) => s.post(`${$}/preview`, { intention: a }),
    folders: (a) => s.get(`${$}/fs${a ? U(a) : ""}`),
    preflight: (a) => s.get(`${$}/preflight${U(a)}`),
    list: () => s.get(`${$}/engagements`),
    get: (a) => s.get(`${$}/engagements/${a}`),
    create: (a, d, i, l = !1) => s.post(`${$}/engagements`, { dir: a, intention: d, targets: i, allowExisting: l }),
    importDir: (a) => s.post(`${$}/engagements/import`, { dir: a }),
    rerender: (a, d) => s.post(`${$}/engagements/${a}/rerender`, { targets: d }),
    forget: (a) => s.del(`${$}/engagements/${a}`),
    rememberSession: (a, d, i) => s.post(`${$}/engagements/${a}/session`, { slotKey: d, title: i }),
    /** A new chat session scoped to the engagement's folder. */
    createSession: (a, d, i) => s.post("/api/chat/slots", { name: a, title: d, project: i })
  };
}
const J = (s) => [
  `This chat is scoped to the FDE engagement in \`${s}\`.`,
  "Before you start:",
  `- Call the fde-kit MCP tool \`fde_get_engagement_context\` with engagementDir "${s}" to load the engagement (intention, active programs, current stage).`,
  "- Read `.fde-manifest.json` and consult the layer references it lists (via `fde_get_skill` with `file`) before you write any design or code. Do not generate AWS patterns from memory.",
  "- The steering files under `.kiro/steering/` apply to everything you do here.",
  "- Stop at every approval gate, question file or confirmation the skill or AI-DLC defines, and wait for my answer. Never approve a gate on my behalf."
].join(`
`);
function fe(s, a) {
  return [
    `Run the FDE delivery step \`${a.command}\` (${a.name}) for customer "${s.customer}".`,
    "",
    J(s.dir),
    "",
    `The step is defined in \`${a.skillPath}\`. Read that file completely and follow it exactly.`,
    "When the step is done, summarise what was produced (with file paths) and name the next delivery step."
  ].join(`
`);
}
function me(s, a) {
  const d = a.map((l) => `${l.command}`).join(" → "), i = a[0];
  return [
    `Let's run the FDE engagement for customer "${s.customer}" in this project.`,
    "",
    J(s.dir),
    "",
    `The delivery flow rendered for this engagement is: ${d || "(no delivery commands found)"}.`,
    i ? `Start with \`${i.command}\`: read \`${i.skillPath}\` and follow it.` : "Describe the active orchestration first, then propose where to start.",
    "Work one step at a time and tell me which step comes next before you move on."
  ].join(`
`);
}
function pe(s, a) {
  const d = (a ?? "kickoff").replace(/^\//, "").replace(/[^A-Za-z0-9-]+/g, "-").slice(0, 40);
  return `fde-${s}-${d}-${Date.now().toString(36)}`;
}
const B = [
  { id: "poc", label: "PoC", hint: "1-2 weeks · AI-DLC + App Builder, governance deferred", goals: ["build", "aidlc", "prototyping"] },
  { id: "mvp", label: "MVP", hint: "3-4 weeks · adds AI-PLC, RAI review, AI Ops when regulated", goals: ["build", "aidlc", "responsible-ai"] },
  {
    id: "production",
    label: "Production",
    hint: "6-8 weeks · all programs, full RAI + compliance gates",
    goals: ["build", "aidlc", "responsible-ai", "ai-operations", "resilience"]
  }
], X = {
  build: "Build an app",
  aidlc: "AI-DLC lifecycle",
  "responsible-ai": "Responsible AI",
  "ai-operations": "AI Operations",
  prototyping: "Prototyping",
  resilience: "Resilience",
  "gen-ai-rollout": "GenAI rollout",
  other: "Other"
}, W = {
  "financial-services": "Financial services",
  healthcare: "Healthcare",
  "life-sciences": "Life sciences",
  entertainment: "Games / entertainment",
  "public-sector": "Public sector",
  retail: "Retail",
  manufacturing: "Manufacturing",
  other: "Other"
}, he = /* @__PURE__ */ new Set(["financial-services", "healthcare", "life-sciences", "public-sector"]), V = [
  {
    label: "KYC verification agent",
    draft: {
      customer: "any-bank",
      industry: "financial-services",
      regulated: !0,
      goals: ["build", "aidlc", "responsible-ai"],
      aimTier: 2,
      notes: "Multi-agent KYC verification system: a supervisor agent coordinating specialist agents on Amazon Bedrock AgentCore. Extract data from identity documents, verify identity against sanctions lists, calculate risk scores and produce compliance-ready reports."
    }
  },
  {
    label: "Insurance claims processor",
    draft: {
      customer: "any-insurer",
      industry: "financial-services",
      regulated: !0,
      goals: ["build", "aidlc", "responsible-ai"],
      aimTier: 2,
      notes: "Multi-agent insurance claims processing: a supervisor agent coordinating specialist agents that classify claims, extract evidence from documents, check policy coverage, flag fraud signals and route decisions to a human adjuster."
    }
  },
  {
    label: "Patient triage agent",
    draft: {
      customer: "any-clinic",
      industry: "healthcare",
      regulated: !0,
      goals: ["build", "aidlc", "responsible-ai"],
      aimTier: 2,
      notes: "Multi-agent patient triage and clinical assistant: a supervisor agent coordinating specialist agents for symptom intake, guideline retrieval, urgency scoring and clinician hand-off, with PHI protection and human-in-the-loop review."
    }
  },
  {
    label: "Supply chain optimisation",
    draft: {
      customer: "any-manufacturer",
      industry: "manufacturing",
      regulated: !1,
      goals: ["build", "aidlc", "responsible-ai"],
      aimTier: 2,
      notes: "Multi-agent supply chain optimisation: a supervisor agent coordinating specialist agents for demand forecasting, inventory risk, supplier disruption monitoring and replenishment recommendations."
    }
  }
], ue = {
  customer: "",
  notes: "",
  industry: "other",
  regulated: !1,
  goals: ["build", "aidlc"],
  aimTier: 2
};
function H(s) {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
}
const K = ["inception", "construction", "operations"];
function ge(s) {
  if (!s) return "—";
  const a = new Date(s);
  return Number.isNaN(a.getTime()) ? s : a.toLocaleString();
}
function ve(s) {
  const a = s.detail ?? {};
  if (s.kind === "intention-patched" && Array.isArray(a.fields)) return `Intention patched: ${a.fields.join(", ")}${a.reason ? ` — ${a.reason}` : ""}`;
  if (s.kind === "engagement-created") return `Engagement created (${a.goals?.join(", ") ?? ""})`;
  const d = Object.keys(a);
  return d.length ? `${s.kind}: ${d.slice(0, 4).map((i) => `${i}=${JSON.stringify(a[i]).slice(0, 40)}`).join(" · ")}` : s.kind;
}
function be({ client: s, id: a, onBack: d, onForgotten: i }) {
  const [l, g] = p(null), [u, m] = p(null), [y, v] = p(null), [o, c] = p(null), { openChat: k } = re(), h = O(async () => {
    try {
      g(await s.get(a)), m(null);
    } catch (n) {
      m(E(n));
    }
  }, [s, a]);
  R(() => {
    h();
    const n = setInterval(() => void h(), 15e3);
    return () => clearInterval(n);
  }, [h]);
  async function P(n) {
    if (!l) return;
    const w = l.steps ?? [], S = n ? fe(l, n) : me(l, w), D = `FDE · ${l.customer} · ${n ? n.command : "kickoff"}`;
    v(n?.command ?? "kickoff"), c(null);
    try {
      const C = await s.createSession(pe(l.id, n?.command), D, l.dir), T = C?.key ?? C?.slot?.key;
      if (!T) throw new Error("The gateway did not return a session key");
      await s.rememberSession(l.id, T, D).catch(() => {
      }), k({ slotKey: T, message: S, autoSend: !1 });
    } catch (C) {
      c(`Could not create a project-scoped session (${E(C)}). Opened a draft chat instead; set its project to ${l.dir}.`), k({ message: S, autoSend: !1 });
    } finally {
      v(null);
    }
  }
  async function F() {
    v("rerender");
    try {
      const n = await s.rerender(a);
      g(n.engagement), c(`Re-rendered: ${n.render.report.written} files written, ${n.render.report.conflicts.length} conflicts.`);
    } catch (n) {
      c(E(n));
    } finally {
      v(null);
    }
  }
  async function I() {
    window.confirm("Remove this engagement from FDE Studio? Its files in the folder are kept.") && (await s.forget(a), i());
  }
  if (u) return /* @__PURE__ */ e("div", { className: "fds-banner err", children: u });
  if (!l) return /* @__PURE__ */ e("p", { className: "fds-muted", children: "Loading…" });
  if (l.missing)
    return /* @__PURE__ */ r("div", { className: "fds-stack", children: [
      /* @__PURE__ */ r("div", { className: "fds-banner warn", children: [
        "The folder ",
        /* @__PURE__ */ e("span", { className: "fds-mono", children: l.dir }),
        " no longer holds this engagement (moved or deleted)."
      ] }),
      /* @__PURE__ */ r("div", { className: "fds-row", children: [
        /* @__PURE__ */ e(b, { onClick: d, children: "Back" }),
        /* @__PURE__ */ e(b, { danger: !0, onClick: () => void I(), children: "Forget it" })
      ] })
    ] });
  const z = l.steps ?? [], L = l.exitCriteria ?? [], N = l.aidlc, A = L.filter((n) => n.status === "met" || n.status === "open"), j = A.filter((n) => n.status === "met").length;
  return /* @__PURE__ */ r("div", { className: "fds-stack", children: [
    /* @__PURE__ */ r("div", { className: "fds-between", children: [
      /* @__PURE__ */ r("div", { className: "fds-stack", style: { gap: 4 }, children: [
        /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: d, children: "← All engagements" }),
        /* @__PURE__ */ e("h2", { className: "fds-title", style: { fontSize: 20 }, children: l.customer }),
        /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", children: l.dir })
      ] }),
      /* @__PURE__ */ r("div", { className: "fds-row", children: [
        /* @__PURE__ */ e(b, { primary: !0, busy: y === "kickoff", onClick: () => void P(null), children: "Start build session" }),
        /* @__PURE__ */ e(b, { busy: y === "rerender", onClick: () => void F(), title: "Render again from state/intention.json", children: "Re-render" }),
        /* @__PURE__ */ e(b, { danger: !0, onClick: () => void I(), children: "Forget" })
      ] })
    ] }),
    o && /* @__PURE__ */ e("div", { className: "fds-banner warn", children: o }),
    l.notes && /* @__PURE__ */ e("p", { style: { margin: 0 }, children: l.notes }),
    /* @__PURE__ */ r("div", { className: "fds-chips", children: [
      l.industry && /* @__PURE__ */ e("span", { className: "fds-rule", children: W[l.industry] ?? l.industry }),
      l.regulated && /* @__PURE__ */ e("span", { className: "fds-rule", children: "regulated" }),
      (l.goals ?? []).map((n) => /* @__PURE__ */ e("span", { className: "fds-rule", children: X[n] ?? n }, n)),
      (l.lenses ?? []).map((n) => /* @__PURE__ */ e("span", { className: "fds-rule hit", children: n }, n))
    ] }),
    /* @__PURE__ */ r("div", { className: "fds-split", children: [
      /* @__PURE__ */ r("div", { className: "fds-stack", children: [
        /* @__PURE__ */ r("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "AI-DLC progress" }),
          /* @__PURE__ */ e("div", { className: "fds-phases", children: K.map((n) => {
            const w = N?.phases?.find((T) => T.phase === n)?.files ?? 0, S = N?.activePhase === n, D = K.indexOf(n), C = N?.activePhase ? K.indexOf(N.activePhase) > D : !1;
            return /* @__PURE__ */ r("div", { className: `fds-phase ${S ? "active" : ""} ${C ? "done" : ""}`, children: [
              /* @__PURE__ */ e("div", { style: { textTransform: "capitalize", fontWeight: 600 }, children: n }),
              /* @__PURE__ */ e("div", { className: "fds-muted fds-small", children: w ? `${w} artifact${w === 1 ? "" : "s"}` : "not started" })
            ] }, n);
          }) }),
          /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { marginTop: 8 }, children: N?.started ? `aidlc-state.md: ${N.stages.checked}/${N.stages.total} stages checked${N.currentStage ? ` · current: ${N.currentStage}` : ""}` : "aidlc-docs/ appears once Inception starts writing requirements." })
        ] }),
        /* @__PURE__ */ r("section", { className: "fds-card", children: [
          /* @__PURE__ */ r("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "Delivery steps" }),
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: "Each opens a chat in this folder with the prompt staged" })
          ] }),
          /* @__PURE__ */ r("div", { className: "fds-steps", children: [
            z.length === 0 && /* @__PURE__ */ e("p", { className: "fds-muted", children: "No delivery commands found in .kiro/skills/." }),
            z.map((n, w) => /* @__PURE__ */ r("div", { className: "fds-step", children: [
              /* @__PURE__ */ e("span", { className: "fds-dot", children: w + 1 }),
              /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ r("div", { children: [
                  /* @__PURE__ */ e("span", { className: "fds-mono", children: n.command }),
                  " ",
                  /* @__PURE__ */ e("strong", { children: n.name })
                ] }),
                /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }, children: n.description })
              ] }),
              /* @__PURE__ */ e(b, { busy: y === n.command, onClick: () => void P(n), "aria-label": `Run ${n.command} in a chat`, children: "Run in chat" })
            ] }, n.command))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "fds-stack", children: [
        /* @__PURE__ */ r("section", { className: "fds-card", children: [
          /* @__PURE__ */ r("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "Exit criteria" }),
            /* @__PURE__ */ r("span", { className: "fds-small fds-muted", children: [
              j,
              "/",
              A.length,
              " checkable met"
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-bar", "aria-hidden": !0, children: /* @__PURE__ */ e("span", { style: { width: `${A.length ? j / A.length * 100 : 0}%` } }) }),
          /* @__PURE__ */ e("div", { style: { marginTop: 8 }, children: L.map((n) => /* @__PURE__ */ r("div", { className: "fds-crit", children: [
            /* @__PURE__ */ e("span", { "aria-label": n.status, title: n.status, children: n.status === "met" ? "✅" : n.status === "open" ? "⬜" : "🔸" }),
            /* @__PURE__ */ r("div", { children: [
              /* @__PURE__ */ e("div", { children: n.description || n.id }),
              /* @__PURE__ */ r("div", { className: "fds-muted fds-small", children: [
                n.program,
                " · ",
                n.check,
                n.target ? /* @__PURE__ */ r("span", { className: "fds-mono", children: [
                  " ",
                  n.target
                ] }) : null
              ] })
            ] })
          ] }, `${n.program}:${n.id}`)) })
        ] }),
        /* @__PURE__ */ r("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "Decision log" }),
          /* @__PURE__ */ e("div", { className: "fds-history", children: (l.history ?? []).slice().reverse().map((n, w) => /* @__PURE__ */ r("div", { className: "fds-hrow", children: [
            /* @__PURE__ */ e("span", { className: "fds-muted", children: ge(n.ts) }),
            /* @__PURE__ */ e("span", { children: ve(n) })
          ] }, `${n.ts}-${w}`)) })
        ] }),
        (l.sessions ?? []).length > 0 && /* @__PURE__ */ r("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "Sessions" }),
          (l.sessions ?? []).map((n) => /* @__PURE__ */ r("div", { className: "fds-between", style: { padding: "4px 0" }, children: [
            /* @__PURE__ */ e("span", { children: n.title || n.slotKey }),
            /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => k({ slotKey: n.slotKey }), children: "Open" })
          ] }, n.slotKey))
        ] }),
        l.readme && /* @__PURE__ */ r("details", { className: "fds-card", children: [
          /* @__PURE__ */ e("summary", { style: { cursor: "pointer" }, children: "Engagement README" }),
          /* @__PURE__ */ e("pre", { className: "fds-pre", style: { marginTop: 8 }, children: l.readme })
        ] })
      ] })
    ] })
  ] });
}
function ye(s) {
  if (!s) return "no activity yet";
  const a = Math.max(0, (Date.now() - new Date(s).getTime()) / 1e3);
  return a < 90 ? "just now" : a < 5400 ? `${Math.round(a / 60)} min ago` : a < 129600 ? `${Math.round(a / 3600)} h ago` : `${Math.round(a / 86400)} d ago`;
}
function Ne({ items: s, onOpen: a, onNew: d }) {
  return s.length === 0 ? /* @__PURE__ */ e(
    ne,
    {
      icon: /* @__PURE__ */ e("span", { style: { fontSize: 32 }, "aria-hidden": !0, children: "🧭" }),
      title: "No engagements yet",
      subtitle: "Pick any project folder, describe the customer in one sentence, and FDE Studio renders a governed FDE harness into it.",
      action: /* @__PURE__ */ e(b, { primary: !0, onClick: d, children: "New engagement" })
    }
  ) : /* @__PURE__ */ e("div", { className: "fds-grid", children: s.map((i) => {
    const l = i.criteria, g = l && l.total ? Math.round(l.met / l.total * 100) : 0;
    return /* @__PURE__ */ r(
      "div",
      {
        className: "fds-card clickable fds-stack",
        role: "button",
        tabIndex: 0,
        onClick: () => a(i.id),
        onKeyDown: (u) => {
          (u.key === "Enter" || u.key === " ") && (u.preventDefault(), a(i.id));
        },
        "aria-label": `Open engagement ${i.customer ?? i.folderName}`,
        children: [
          /* @__PURE__ */ r("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-title", children: i.customer ?? i.folderName }),
            i.missing ? /* @__PURE__ */ e("span", { className: "fds-rule", children: "folder missing" }) : /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: ye(i.lastActivity) })
          ] }),
          /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", title: i.dir, style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: i.dir }),
          !i.missing && /* @__PURE__ */ r(se, { children: [
            /* @__PURE__ */ r("div", { className: "fds-chips", children: [
              i.industry && /* @__PURE__ */ e("span", { className: "fds-rule", children: W[i.industry] ?? i.industry }),
              i.regulated && /* @__PURE__ */ e("span", { className: "fds-rule", children: "regulated" }),
              /* @__PURE__ */ r("span", { className: "fds-rule", children: [
                i.programs?.length ?? 0,
                " programs"
              ] }),
              (i.lenses ?? []).map((u) => /* @__PURE__ */ e("span", { className: "fds-rule hit", children: u }, u))
            ] }),
            /* @__PURE__ */ r("div", { className: "fds-stack", style: { gap: 4 }, children: [
              /* @__PURE__ */ r("div", { className: "fds-between fds-small", children: [
                /* @__PURE__ */ r("span", { children: [
                  "AI-DLC: ",
                  /* @__PURE__ */ e("strong", { style: { textTransform: "capitalize" }, children: i.aidlc?.activePhase ?? "not started" })
                ] }),
                /* @__PURE__ */ r("span", { className: "fds-muted", children: [
                  "exit criteria ",
                  l?.met ?? 0,
                  "/",
                  l?.total ?? 0
                ] })
              ] }),
              /* @__PURE__ */ e("div", { className: "fds-bar", "aria-hidden": !0, children: /* @__PURE__ */ e("span", { style: { width: `${g}%` } }) })
            ] })
          ] })
        ]
      },
      i.id
    );
  }) });
}
function xe({ client: s, value: a, onChange: d }) {
  const [i, l] = p(null), [g, u] = p(null), [m, y] = p(a), v = O(
    async (o) => {
      u(null);
      try {
        l(await s.folders(o));
      } catch (c) {
        u(E(c));
      }
    },
    [s]
  );
  return R(() => {
    v(void 0);
  }, [v]), R(() => y(a), [a]), /* @__PURE__ */ r("div", { className: "fds-stack", children: [
    /* @__PURE__ */ r("div", { className: "fds-row", style: { flexWrap: "nowrap" }, children: [
      /* @__PURE__ */ e(
        q,
        {
          "aria-label": "Project folder path",
          placeholder: "/Users/you/Projects/my-repo",
          value: m,
          onChange: (o) => y(o.target.value),
          onKeyDown: (o) => {
            o.key === "Enter" && d(m.trim());
          },
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e(b, { onClick: () => d(m.trim()), disabled: !m.trim(), children: "Use path" })
    ] }),
    i && /* @__PURE__ */ r("div", { className: "fds-stack", style: { gap: 6 }, children: [
      /* @__PURE__ */ r("div", { className: "fds-between fds-small", children: [
        /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", title: i.dir, children: i.dir }),
        i.parent && /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => void v(i.parent ?? void 0), children: "↑ Up" })
      ] }),
      /* @__PURE__ */ r("div", { className: "fds-folders", role: "list", "aria-label": "Folders", children: [
        i.folders.length === 0 && /* @__PURE__ */ e("div", { className: "fds-folder fds-muted", children: "No sub-folders" }),
        i.folders.map((o) => /* @__PURE__ */ r("div", { role: "listitem", className: "fds-row", style: { gap: 0, flexWrap: "nowrap" }, children: [
          /* @__PURE__ */ r(
            "button",
            {
              className: "fds-folder",
              "aria-pressed": a === o.path,
              onClick: () => d(o.path),
              onDoubleClick: () => void v(o.path),
              title: "Click to select, double-click to open",
              children: [
                /* @__PURE__ */ e("span", { "aria-hidden": !0, children: "📁" }),
                /* @__PURE__ */ e("span", { style: { flex: 1 }, children: o.name }),
                o.git && /* @__PURE__ */ e("span", { className: "fds-rule", children: "git" }),
                o.engagement && /* @__PURE__ */ e("span", { className: "fds-rule hit", children: "FDE" })
              ]
            }
          ),
          /* @__PURE__ */ e("button", { className: "fds-folder", style: { width: "auto" }, "aria-label": `Open ${o.name}`, onClick: () => void v(o.path), children: "›" })
        ] }, o.path))
      ] })
    ] }),
    g && /* @__PURE__ */ e("div", { className: "fds-banner err", children: g })
  ] });
}
function Y(s) {
  return String(s.id ?? s.lensId ?? JSON.stringify(s));
}
function ke({ resolution: s, compact: a = !1 }) {
  return /* @__PURE__ */ r("div", { className: "fds-stack", children: [
    /* @__PURE__ */ r("div", { className: "fds-row", children: [
      /* @__PURE__ */ r("strong", { children: [
        s.active.length,
        " programs active"
      ] }),
      s.lenses.map((d) => /* @__PURE__ */ r("span", { className: "fds-chip", "aria-pressed": "true", role: "note", children: [
        "Lens: ",
        Y(d).replace(/-lens$/, "")
      ] }, Y(d))),
      s.lenses.length === 0 && /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: "No industry lens" })
    ] }),
    /* @__PURE__ */ e("div", { role: "list", "aria-label": "Active programs", children: s.active.map((d) => /* @__PURE__ */ r("div", { className: "fds-prog", role: "listitem", children: [
      /* @__PURE__ */ e("span", { className: "fds-score", title: "Activation weight", children: d.score }),
      /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
        /* @__PURE__ */ r("div", { children: [
          /* @__PURE__ */ e("strong", { children: d.name }),
          " ",
          /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: d.id })
        ] }),
        !a && /* @__PURE__ */ e("div", { className: "fds-chips", style: { marginTop: 4 }, children: d.trace.filter((i) => i.matched).map((i) => /* @__PURE__ */ r("span", { className: "fds-rule hit", title: `weight ${i.weight}`, children: [
          "✓ ",
          i.when
        ] }, i.when)) }),
        /* @__PURE__ */ r("div", { className: "fds-muted fds-small", style: { marginTop: 2 }, children: [
          d.skills,
          " skills · ",
          d.steering,
          " steering · ",
          d.exitCriteria.length,
          " exit criteria"
        ] })
      ] })
    ] }, d.id)) }),
    s.inactive.length > 0 && /* @__PURE__ */ r("details", { children: [
      /* @__PURE__ */ r("summary", { className: "fds-muted fds-small", style: { cursor: "pointer" }, children: [
        s.inactive.length,
        " program",
        s.inactive.length === 1 ? "" : "s",
        " stay dark"
      ] }),
      s.inactive.map((d) => /* @__PURE__ */ r("div", { className: "fds-prog", children: [
        /* @__PURE__ */ e("span", { className: "fds-score off", children: "–" }),
        /* @__PURE__ */ r("div", { children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("strong", { children: d.name }),
            " ",
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: d.id })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-chips", style: { marginTop: 4 }, children: d.rules.map((i) => /* @__PURE__ */ r("span", { className: "fds-rule", title: `weight ${i.weight}, not matched`, children: [
            "✗ ",
            i.when
          ] }, i.when)) })
        ] })
      ] }, d.id))
    ] })
  ] });
}
const we = {
  kiro: "Kiro / Kiro Crew",
  claude: "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  copilot: "GitHub Copilot"
};
function $e(s, a) {
  return s.length === a.length && s.every((d) => a.includes(d));
}
function Ce({
  client: s,
  catalog: a,
  onCreated: d,
  onCancel: i,
  onOpenExisting: l
}) {
  const [g, u] = p(""), [m, y] = p(null), [v, o] = p(null), [c, k] = p(ue), [h, P] = p(["kiro"]), [F, I] = p(null), [z, L] = p(null), [N, A] = p(!1), [j, n] = p(null), [w, S] = p(!1), D = ae(0);
  R(() => {
    y(null), o(null), S(!1), g && s.preflight(g).then((t) => {
      y(t), k((f) => f.customer ? f : { ...f, customer: H(t.folderName) });
    }).catch((t) => o(E(t)));
  }, [s, g]), R(() => {
    const t = ++D.current;
    if (!c.customer || c.goals.length === 0) {
      I(null), L(c.goals.length === 0 ? "Pick at least one goal" : null);
      return;
    }
    const f = setTimeout(() => {
      s.preview(c).then((x) => {
        D.current === t && (I(x.resolution), L(null));
      }).catch((x) => {
        D.current === t && (I(null), L(E(x)));
      });
    }, 250);
    return () => clearTimeout(f);
  }, [s, c]);
  const C = _(() => B.find((t) => $e(t.goals, c.goals))?.id ?? null, [c.goals]), T = _(() => new Set(a.lenses.map((t) => t.industry)), [a]), M = (t, f) => k((x) => ({ ...x, [t]: f })), Z = (t) => k((f) => ({ ...f, goals: f.goals.includes(t) ? f.goals.filter((x) => x !== t) : [...f.goals, t] })), Q = (t) => P((f) => f.includes(t) ? f.length > 1 ? f.filter((x) => x !== t) : f : [...f, t]), ee = !!g && !!m && !!F && !N && h.length > 0;
  async function G(t) {
    A(!0), n(null);
    try {
      const f = await s.create(g, c, h, t);
      d(f.engagement.id);
    } catch (f) {
      oe(f) === "engagement_exists" ? S(!0) : n(E(f));
    } finally {
      A(!1);
    }
  }
  return /* @__PURE__ */ r("div", { className: "fds-split", children: [
    /* @__PURE__ */ r("div", { className: "fds-stack", children: [
      /* @__PURE__ */ r("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step1", children: [
        /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step1", children: "1 · Project folder" }),
        /* @__PURE__ */ e(xe, { client: s, value: g, onChange: u }),
        v && /* @__PURE__ */ e("div", { className: "fds-banner err", children: v }),
        m && /* @__PURE__ */ r("div", { className: "fds-chips", "aria-label": "Folder check", children: [
          /* @__PURE__ */ e("span", { className: "fds-rule", children: m.folderName }),
          /* @__PURE__ */ e("span", { className: `fds-rule ${m.git ? "hit" : ""}`, children: m.git ? "git repo" : "no git" }),
          m.empty && /* @__PURE__ */ e("span", { className: "fds-rule", children: "empty" }),
          m.kiroDir && /* @__PURE__ */ e("span", { className: "fds-rule", children: "has .kiro/" }),
          m.aidlcDocs && /* @__PURE__ */ e("span", { className: "fds-rule", children: "has aidlc-docs/" }),
          m.readme === "project" && /* @__PURE__ */ e("span", { className: "fds-rule", children: "README kept → kit writes FDE-README.md" })
        ] }),
        m?.existingEngagement && /* @__PURE__ */ r("div", { className: "fds-banner warn fds-between", children: [
          /* @__PURE__ */ e("span", { children: "This folder already holds an FDE engagement." }),
          m.registeredId ? /* @__PURE__ */ e(b, { onClick: () => l(m.registeredId), children: "Open it" }) : /* @__PURE__ */ e(
            b,
            {
              onClick: async () => {
                try {
                  const t = await s.importDir(g);
                  l(t.engagement.id);
                } catch (t) {
                  o(E(t));
                }
              },
              children: "Import it"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ r("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step2", children: [
        /* @__PURE__ */ r("div", { className: "fds-between", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step2", style: { margin: 0 }, children: "2 · Intention" }),
          /* @__PURE__ */ r("label", { className: "fds-row fds-small fds-muted", style: { gap: 6 }, children: [
            "Start from",
            /* @__PURE__ */ r(
              "select",
              {
                className: "fds-select",
                style: { width: "auto" },
                value: "",
                onChange: (t) => {
                  const f = V.find((x) => x.label === t.target.value);
                  f && k({ ...f.draft, customer: c.customer || f.draft.customer });
                },
                children: [
                  /* @__PURE__ */ e("option", { value: "", children: "a workshop example…" }),
                  V.map((t) => /* @__PURE__ */ e("option", { children: t.label }, t.label))
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-notes", children: "What does the customer need? (one or two sentences)" }),
          /* @__PURE__ */ e(
            "textarea",
            {
              id: "fds-notes",
              className: "fds-textarea",
              placeholder: "A multi-agent system where a supervisor agent coordinates specialist agents on Amazon Bedrock AgentCore to …",
              value: c.notes,
              onChange: (t) => M("notes", t.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ r("div", { className: "fds-row", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ r("div", { className: "fds-field", style: { flex: "1 1 200px" }, children: [
            /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-customer", children: "Customer id (kebab-case)" }),
            /* @__PURE__ */ e(q, { id: "fds-customer", value: c.customer, onChange: (t) => M("customer", H(t.target.value)), placeholder: "any-bank" })
          ] }),
          /* @__PURE__ */ r("div", { className: "fds-field", style: { flex: "1 1 200px" }, children: [
            /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-industry", children: "Industry" }),
            /* @__PURE__ */ e(
              "select",
              {
                id: "fds-industry",
                className: "fds-select",
                value: c.industry,
                onChange: (t) => {
                  const f = t.target.value;
                  k((x) => ({ ...x, industry: f, regulated: he.has(f) }));
                },
                children: a.industries.map((t) => /* @__PURE__ */ r("option", { value: t, children: [
                  W[t] ?? t,
                  T.has(t) ? "  · lens" : ""
                ] }, t))
              }
            )
          ] }),
          /* @__PURE__ */ r("div", { className: "fds-field", children: [
            /* @__PURE__ */ e("span", { className: "fds-label", id: "fds-reg", children: "Regulated" }),
            /* @__PURE__ */ e(ie, { checked: c.regulated, onChange: (t) => M("regulated", t), label: "Regulated", describedBy: "fds-reg" })
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("span", { className: "fds-label", children: "Delivery tier" }),
          /* @__PURE__ */ r("div", { className: "fds-row", children: [
            /* @__PURE__ */ e("div", { className: "fds-seg", role: "group", "aria-label": "Delivery tier", children: B.map((t) => /* @__PURE__ */ e("button", { "aria-pressed": C === t.id, onClick: () => M("goals", [...t.goals]), title: t.hint, children: t.label }, t.id)) }),
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: B.find((t) => t.id === C)?.hint ?? "Custom goal set" })
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("span", { className: "fds-label", children: "Goals" }),
          /* @__PURE__ */ e("div", { className: "fds-chips", role: "group", "aria-label": "Goals", children: a.goals.map((t) => /* @__PURE__ */ e("button", { className: "fds-chip", "aria-pressed": c.goals.includes(t), onClick: () => Z(t), children: X[t] ?? t }, t)) })
        ] }),
        /* @__PURE__ */ r("div", { className: "fds-row", children: [
          /* @__PURE__ */ r("div", { className: "fds-field", style: { flex: "1 1 220px" }, children: [
            /* @__PURE__ */ r("label", { className: "fds-label", htmlFor: "fds-aim", children: [
              "AI maturity (AIM tier): ",
              c.aimTier
            ] }),
            /* @__PURE__ */ e("input", { id: "fds-aim", type: "range", min: 1, max: 5, step: 1, value: c.aimTier, onChange: (t) => M("aimTier", Number(t.target.value)) })
          ] }),
          /* @__PURE__ */ r("div", { className: "fds-field", style: { flex: "1 1 260px" }, children: [
            /* @__PURE__ */ e("span", { className: "fds-label", children: "Render for" }),
            /* @__PURE__ */ e("div", { className: "fds-chips", role: "group", "aria-label": "Render targets", children: a.targets.map((t) => /* @__PURE__ */ e("button", { className: "fds-chip", "aria-pressed": h.includes(t), onClick: () => Q(t), children: we[t] ?? t }, t)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "fds-stack", style: { position: "sticky", top: 0 }, children: [
      /* @__PURE__ */ r("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step3", "aria-live": "polite", children: [
        /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step3", children: "3 · What the kit will activate" }),
        !c.customer && /* @__PURE__ */ e("p", { className: "fds-muted fds-small", children: "Pick a folder or enter a customer id to see the resolution." }),
        z && /* @__PURE__ */ e("div", { className: "fds-banner err", children: z }),
        F && /* @__PURE__ */ e(ke, { resolution: F })
      ] }),
      /* @__PURE__ */ r("section", { className: "fds-card fds-stack", children: [
        j && /* @__PURE__ */ e("div", { className: "fds-banner err", children: j }),
        w && /* @__PURE__ */ r("div", { className: "fds-banner warn fds-stack", children: [
          /* @__PURE__ */ r("span", { children: [
            "This folder already has an engagement. Re-rendering replaces its intention with this one; files you edited by hand go to",
            /* @__PURE__ */ e("span", { className: "fds-mono", children: " .fde-conflict/" }),
            " instead of being overwritten."
          ] }),
          /* @__PURE__ */ r("div", { className: "fds-row", children: [
            /* @__PURE__ */ e(b, { danger: !0, onClick: () => void G(!0), busy: N, children: "Re-render with this intention" }),
            /* @__PURE__ */ e(b, { onClick: () => S(!1), children: "Keep the existing one" })
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "fds-between", children: [
          /* @__PURE__ */ e(b, { onClick: i, children: "Cancel" }),
          /* @__PURE__ */ e(b, { primary: !0, disabled: !ee, busy: N, onClick: () => void G(!1), children: "Render harness into folder" })
        ] }),
        /* @__PURE__ */ r("p", { className: "fds-muted fds-small", style: { margin: 0 }, children: [
          "Writes ",
          /* @__PURE__ */ e("span", { className: "fds-mono", children: ".kiro/steering" }),
          ", ",
          /* @__PURE__ */ e("span", { className: "fds-mono", children: ".kiro/skills" }),
          ", ",
          /* @__PURE__ */ e("span", { className: "fds-mono", children: "state/" }),
          " and",
          " ",
          /* @__PURE__ */ e("span", { className: "fds-mono", children: ".fde-manifest.json" }),
          " into the folder. Nothing is committed or pushed."
        ] })
      ] })
    ] })
  ] });
}
const Ee = `
.fds { display:flex; flex-direction:column; min-height:0; flex:1; color:var(--text); }
.fds-body { padding:0 24px 32px; overflow-y:auto; flex:1; min-height:0; }
.fds-row { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
.fds-between { display:flex; justify-content:space-between; align-items:center; gap:12px; }
.fds-grid { display:grid; gap:14px; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); }
.fds-split { display:grid; gap:16px; grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); align-items:start; }
@media (max-width: 1100px) { .fds-split { grid-template-columns:1fr; } }
.fds-stack { display:flex; flex-direction:column; gap:12px; }
.fds-muted { color:var(--muted); }
.fds-small { font-size:12px; }
.fds-mono { font-family:var(--mono, ui-monospace, SFMono-Regular, Menlo, monospace); font-size:12px; }
.fds-h { font-size:13px; font-weight:600; color:var(--text-strong, var(--text)); margin:0 0 8px; text-transform:uppercase; letter-spacing:.04em; }
.fds-card { background:var(--card, var(--bg-elevated)); border:1px solid var(--border); border-radius:var(--radius-lg, 12px); padding:16px; }
.fds-card.clickable { cursor:pointer; transition:border-color .15s; }
.fds-card.clickable:hover, .fds-card.clickable:focus-visible { border-color:var(--accent); outline:none; }
.fds-title { font-size:16px; font-weight:600; color:var(--text-strong, var(--text)); margin:0; }
.fds-field { display:flex; flex-direction:column; gap:6px; }
.fds-label { font-size:12px; font-weight:600; color:var(--muted); }
.fds-textarea, .fds-select { width:100%; background:var(--bg-elevated, var(--card)); color:var(--text); border:1px solid var(--border); border-radius:var(--radius-md, 8px); padding:8px 10px; font:inherit; font-size:13px; }
.fds-textarea { min-height:110px; resize:vertical; line-height:1.45; }
.fds-textarea:focus, .fds-select:focus { outline:2px solid var(--accent); outline-offset:-1px; }
.fds-chips { display:flex; flex-wrap:wrap; gap:6px; }
.fds-chip { border:1px solid var(--border); background:transparent; color:var(--text); border-radius:999px; padding:4px 10px; font-size:12px; cursor:pointer; }
.fds-chip[aria-pressed="true"] { background:var(--accent-subtle, var(--bg-accent)); border-color:var(--accent); color:var(--text-strong, var(--text)); }
.fds-chip:focus-visible { outline:2px solid var(--accent); outline-offset:1px; }
.fds-seg { display:inline-flex; border:1px solid var(--border); border-radius:var(--radius-md, 8px); overflow:hidden; }
.fds-seg button { background:transparent; color:var(--text); border:0; padding:6px 12px; font-size:12px; cursor:pointer; }
.fds-seg button + button { border-left:1px solid var(--border); }
.fds-seg button[aria-pressed="true"] { background:var(--accent-subtle, var(--bg-accent)); color:var(--text-strong, var(--text)); font-weight:600; }
.fds-prog { display:flex; gap:10px; align-items:flex-start; padding:8px 0; border-bottom:1px solid var(--border); }
.fds-prog:last-child { border-bottom:0; }
.fds-score { min-width:34px; text-align:center; font-weight:700; font-size:12px; border-radius:6px; padding:2px 4px; background:var(--accent-subtle, var(--bg-accent)); color:var(--text-strong, var(--text)); }
.fds-score.off { background:transparent; border:1px dashed var(--border); color:var(--muted); }
.fds-rule { font-family:var(--mono, ui-monospace, monospace); font-size:11px; padding:1px 6px; border-radius:4px; background:var(--bg-hover, transparent); color:var(--muted); }
.fds-rule.hit { color:var(--ok); }
.fds-folders { max-height:280px; overflow-y:auto; border:1px solid var(--border); border-radius:var(--radius-md, 8px); }
.fds-folder { display:flex; width:100%; gap:8px; align-items:center; padding:7px 10px; background:transparent; border:0; border-bottom:1px solid var(--border); color:var(--text); cursor:pointer; text-align:left; font-size:13px; }
.fds-folder:last-child { border-bottom:0; }
.fds-folder:hover, .fds-folder:focus-visible { background:var(--bg-hover); outline:none; }
.fds-folder[aria-pressed="true"] { background:var(--accent-subtle, var(--bg-accent)); }
.fds-steps { display:flex; flex-direction:column; }
.fds-step { display:grid; grid-template-columns:28px 1fr auto; gap:10px; align-items:center; padding:10px 0; border-bottom:1px solid var(--border); }
.fds-step:last-child { border-bottom:0; }
.fds-dot { width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; border:1px solid var(--border); color:var(--muted); }
.fds-phases { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.fds-phase { border:1px solid var(--border); border-radius:var(--radius-md, 8px); padding:10px; }
.fds-phase.active { border-color:var(--accent); background:var(--accent-subtle, transparent); }
.fds-phase.done { border-color:var(--ok); }
.fds-bar { height:6px; border-radius:3px; background:var(--bg-hover, var(--border)); overflow:hidden; }
.fds-bar > span { display:block; height:100%; background:var(--accent); }
.fds-crit { display:flex; gap:8px; align-items:flex-start; padding:6px 0; font-size:13px; }
.fds-history { display:flex; flex-direction:column; gap:6px; max-height:320px; overflow-y:auto; }
.fds-hrow { display:grid; grid-template-columns:150px 1fr; gap:10px; font-size:12px; }
.fds-banner { border-radius:var(--radius-md, 8px); padding:10px 12px; font-size:13px; border:1px solid var(--border); }
.fds-banner.err { border-color:var(--danger); background:var(--danger-subtle, transparent); }
.fds-banner.warn { border-color:var(--warn); background:var(--warn-subtle, transparent); }
.fds-banner.ok { border-color:var(--ok); }
.fds-pre { white-space:pre-wrap; font-family:var(--mono, ui-monospace, monospace); font-size:12px; max-height:360px; overflow:auto; background:var(--bg-hover, transparent); padding:10px; border-radius:var(--radius-md, 8px); margin:0; }
.fds-link { background:none; border:0; color:var(--accent); cursor:pointer; padding:0; font:inherit; }
.fds-link:focus-visible { outline:2px solid var(--accent); }
@media (prefers-reduced-motion: reduce) { .fds-card.clickable { transition:none; } }
`;
function Se() {
  if (typeof document > "u") return;
  const s = "fde-studio-styles";
  if (document.getElementById(s)) return;
  const a = document.createElement("style");
  a.id = s, a.textContent = Ee, document.head.appendChild(a);
}
Se();
function De() {
  if (typeof window > "u") return { kind: "list" };
  const s = new URLSearchParams(window.location.search), a = s.get("engagement");
  return a && /^[A-Za-z0-9-]{1,64}$/.test(a) ? { kind: "detail", id: a } : s.get("view") === "new" ? { kind: "new" } : { kind: "list" };
}
function Ae(s) {
  if (typeof window > "u") return;
  const a = new URL(window.location.href);
  a.searchParams.delete("engagement"), a.searchParams.delete("view"), s.kind === "detail" && a.searchParams.set("engagement", s.id), s.kind === "new" && a.searchParams.set("view", "new"), window.history.replaceState(window.history.state, "", a);
}
function Le() {
  const s = te(), a = _(() => ce(s), [s]), [d, i] = p(De), [l, g] = p(null), [u, m] = p(null), [y, v] = p(null), o = O((h) => {
    i(h), Ae(h);
  }, []), c = O(async () => {
    try {
      const [h, P] = await Promise.all([a.catalog(), a.list()]);
      g(h), m(P.engagements), v(null);
    } catch (h) {
      v(E(h));
    }
  }, [a]);
  R(() => {
    c();
  }, [c]), R(() => {
    d.kind === "list" && c();
  }, [d, c]);
  const k = l ? `FDE Delivery Kit ${l.kit.version} · ${l.programs.length} programs · ${l.lenses.length} industry lenses · AI-DLC built in` : "Turn one sentence into a governed FDE harness, in any project";
  return /* @__PURE__ */ r("div", { className: "fds", children: [
    /* @__PURE__ */ e(
      de,
      {
        title: "FDE Studio",
        subtitle: k,
        actions: d.kind === "list" ? /* @__PURE__ */ e(b, { primary: !0, onClick: () => o({ kind: "new" }), disabled: !l, children: "New engagement" }) : void 0
      }
    ),
    /* @__PURE__ */ r("div", { className: "fds-body", children: [
      y && /* @__PURE__ */ r("div", { className: "fds-banner err fds-between", role: "alert", children: [
        /* @__PURE__ */ r("span", { children: [
          "FDE Studio's backend did not answer: ",
          y
        ] }),
        /* @__PURE__ */ e(b, { onClick: () => void c(), children: "Retry" })
      ] }),
      d.kind === "list" && u && /* @__PURE__ */ e(Ne, { items: u, onOpen: (h) => o({ kind: "detail", id: h }), onNew: () => o({ kind: "new" }) }),
      d.kind === "list" && !u && !y && /* @__PURE__ */ e("p", { className: "fds-muted", children: "Loading…" }),
      d.kind === "new" && l && /* @__PURE__ */ e(
        Ce,
        {
          client: a,
          catalog: l,
          onCreated: (h) => o({ kind: "detail", id: h }),
          onOpenExisting: (h) => o({ kind: "detail", id: h }),
          onCancel: () => o({ kind: "list" })
        }
      ),
      d.kind === "detail" && /* @__PURE__ */ e(be, { client: a, id: d.id, onBack: () => o({ kind: "list" }), onForgotten: () => o({ kind: "list" }) })
    ] })
  ] });
}
export {
  Le as default
};
