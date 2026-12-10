import { jsx as e, jsxs as s, Fragment as se } from "react/jsx-runtime";
import { useState as h, useCallback as K, useEffect as T, useRef as ae, useMemo as G } from "react";
import { useChatLauncher as re, useAppApi as te } from "@kirocrew/app-sdk";
import { Btn as b, EmptyState as ne, Input as X, Toggle as ie, PageHeader as le } from "@kirocrew/app-sdk/ui";
const de = "fde-studio", $ = `/apps/${de}/api`;
function E(a) {
  const r = a?.body;
  if (typeof r == "string")
    try {
      const l = JSON.parse(r);
      if (l?.message) return String(l.message);
    } catch {
    }
  return a instanceof Error ? a.message : String(a);
}
function oe(a) {
  const r = a?.body;
  if (typeof r != "string") return null;
  try {
    return JSON.parse(r)?.error ?? null;
  } catch {
    return null;
  }
}
const H = (a) => `?dir=${encodeURIComponent(a)}`;
function ce(a) {
  return {
    catalog: () => a.get(`${$}/catalog`),
    preview: (r) => a.post(`${$}/preview`, { intention: r }),
    folders: (r) => a.get(`${$}/fs${r ? H(r) : ""}`),
    preflight: (r) => a.get(`${$}/preflight${H(r)}`),
    list: () => a.get(`${$}/engagements`),
    get: (r) => a.get(`${$}/engagements/${r}`),
    create: (r, l, i, d = !1) => a.post(`${$}/engagements`, { dir: r, intention: l, targets: i, allowExisting: d }),
    importDir: (r) => a.post(`${$}/engagements/import`, { dir: r }),
    rerender: (r, l) => a.post(`${$}/engagements/${r}/rerender`, { targets: l }),
    forget: (r) => a.del(`${$}/engagements/${r}`),
    rememberSession: (r, l, i) => a.post(`${$}/engagements/${r}/session`, { slotKey: l, title: i }),
    /** A new chat session scoped to the engagement's folder. */
    createSession: (r, l, i) => a.post("/api/chat/slots", { name: r, title: l, project: i })
  };
}
const Z = (a) => [
  `This chat is scoped to the FDE engagement in \`${a}\`.`,
  "Before you start:",
  `- Call the fde-kit MCP tool \`fde_get_engagement_context\` with engagementDir "${a}" to load the engagement (intention, active programs, current stage).`,
  "- Read `.fde-manifest.json` and consult the layer references it lists (via `fde_get_skill` with `file`) before you write any design or code. Do not generate AWS patterns from memory.",
  "- The steering files under `.kiro/steering/` apply to everything you do here.",
  "- Stop at every approval gate, question file or confirmation the skill or AI-DLC defines, and wait for my answer. Never approve a gate on my behalf."
].join(`
`);
function fe(a, r) {
  return [
    `Run the FDE delivery step \`${r.command}\` (${r.name}) for customer "${a.customer}".`,
    "",
    Z(a.dir),
    "",
    `The step is defined in \`${r.skillPath}\`. Read that file completely and follow it exactly.`,
    "When the step is done, summarise what was produced (with file paths) and name the next delivery step."
  ].join(`
`);
}
function me(a, r) {
  const l = r.map((d) => `${d.command}`).join(" → "), i = r[0];
  return [
    `Let's run the FDE engagement for customer "${a.customer}" in this project.`,
    "",
    Z(a.dir),
    "",
    `The delivery flow rendered for this engagement is: ${l || "(no delivery commands found)"}.`,
    i ? `Start with \`${i.command}\`: read \`${i.skillPath}\` and follow it.` : "Describe the active orchestration first, then propose where to start.",
    "Work one step at a time and tell me which step comes next before you move on."
  ].join(`
`);
}
function pe(a, r) {
  const l = (r ?? "kickoff").replace(/^\//, "").replace(/[^A-Za-z0-9-]+/g, "-").slice(0, 40);
  return `fde-${a}-${l}-${Date.now().toString(36)}`;
}
const _ = [
  { id: "poc", label: "PoC", hint: "1-2 weeks · AI-DLC + App Builder, governance deferred", goals: ["build", "aidlc", "prototyping"] },
  { id: "mvp", label: "MVP", hint: "3-4 weeks · adds AI-PLC, RAI review, AI Ops when regulated", goals: ["build", "aidlc", "responsible-ai"] },
  {
    id: "production",
    label: "Production",
    hint: "6-8 weeks · all programs, full RAI + compliance gates",
    goals: ["build", "aidlc", "responsible-ai", "ai-operations", "resilience"]
  }
], Q = {
  build: "Build an app",
  aidlc: "AI-DLC lifecycle",
  "responsible-ai": "Responsible AI",
  "ai-operations": "AI Operations",
  prototyping: "Prototyping",
  resilience: "Resilience",
  "gen-ai-rollout": "GenAI rollout",
  other: "Other"
}, U = {
  "financial-services": "Financial services",
  healthcare: "Healthcare",
  "life-sciences": "Life sciences",
  entertainment: "Games / entertainment",
  "public-sector": "Public sector",
  retail: "Retail",
  manufacturing: "Manufacturing",
  other: "Other"
}, he = /* @__PURE__ */ new Set(["financial-services", "healthcare", "life-sciences", "public-sector"]), Y = [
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
function q(a) {
  return a.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
}
const W = ["inception", "construction", "operations"];
function ge(a) {
  if (!a) return "—";
  const r = new Date(a);
  return Number.isNaN(r.getTime()) ? a : r.toLocaleString();
}
function ve(a) {
  const r = a.detail ?? {};
  if (a.kind === "intention-patched" && Array.isArray(r.fields)) return `Intention patched: ${r.fields.join(", ")}${r.reason ? ` — ${r.reason}` : ""}`;
  if (a.kind === "engagement-created") return `Engagement created (${r.goals?.join(", ") ?? ""})`;
  const l = Object.keys(r);
  return l.length ? `${a.kind}: ${l.slice(0, 4).map((i) => `${i}=${JSON.stringify(r[i]).slice(0, 40)}`).join(" · ")}` : a.kind;
}
function be({ client: a, id: r, onBack: l, onForgotten: i }) {
  const [d, g] = h(null), [u, m] = h(null), [N, v] = h(null), [o, c] = h(null), { openChat: w } = re(), p = K(async () => {
    try {
      g(await a.get(r)), m(null);
    } catch (t) {
      m(E(t));
    }
  }, [a, r]);
  T(() => {
    p();
    const t = setInterval(() => void p(), 15e3);
    return () => clearInterval(t);
  }, [p]);
  async function R(t) {
    if (!d) return;
    const y = d.steps ?? [], z = t ? fe(d, t) : me(d, y), C = `FDE · ${d.customer} · ${t ? t.command : "kickoff"}`;
    v(t?.command ?? "kickoff"), c(null);
    try {
      const S = await a.createSession(pe(d.id, t?.command), C, d.dir), A = S?.key ?? S?.slot?.key;
      if (!A) throw new Error("The gateway did not return a session key");
      await a.rememberSession(d.id, A, C).catch(() => {
      }), p(), w({ slotKey: A, message: z, autoSend: !1 });
    } catch (S) {
      c(`Could not create a project-scoped session (${E(S)}). Opened a draft chat instead; set its project to ${d.dir}.`), w({ message: z, autoSend: !1 });
    } finally {
      v(null);
    }
  }
  async function j() {
    v("rerender");
    try {
      const t = await a.rerender(r);
      g(t.engagement), c(`Re-rendered: ${t.render.report.written} files written, ${t.render.report.conflicts.length} conflicts.`);
    } catch (t) {
      c(E(t));
    } finally {
      v(null);
    }
  }
  async function P() {
    window.confirm("Remove this engagement from FDE Studio? Its files in the folder are kept.") && (await a.forget(r), i());
  }
  if (u) return /* @__PURE__ */ e("div", { className: "fds-banner err", children: u });
  if (!d) return /* @__PURE__ */ e("p", { className: "fds-muted", children: "Loading…" });
  if (d.missing)
    return /* @__PURE__ */ s("div", { className: "fds-stack", children: [
      /* @__PURE__ */ s("div", { className: "fds-banner warn", children: [
        "The folder ",
        /* @__PURE__ */ e("span", { className: "fds-mono", children: d.dir }),
        " no longer holds this engagement (moved or deleted)."
      ] }),
      /* @__PURE__ */ s("div", { className: "fds-row", children: [
        /* @__PURE__ */ e(b, { onClick: l, children: "Back" }),
        /* @__PURE__ */ e(b, { danger: !0, onClick: () => void P(), children: "Forget it" })
      ] })
    ] });
  const I = d.steps ?? [], M = I.filter((t) => t.core), D = I.filter((t) => !t.core), O = (t, y) => /* @__PURE__ */ s("div", { className: "fds-step", children: [
    /* @__PURE__ */ e("span", { className: "fds-dot", children: y }),
    /* @__PURE__ */ s("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ s("div", { children: [
        /* @__PURE__ */ e("span", { className: "fds-mono", children: t.command }),
        " ",
        /* @__PURE__ */ e("strong", { children: t.name })
      ] }),
      /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }, children: t.description })
    ] }),
    /* @__PURE__ */ e(b, { busy: N === t.command, onClick: () => void R(t), "aria-label": `Run ${t.command} in a chat`, children: "Run in chat" })
  ] }, t.command), B = d.exitCriteria ?? [], k = d.aidlc, L = B.filter((t) => t.status === "met" || t.status === "open"), F = L.filter((t) => t.status === "met").length;
  return /* @__PURE__ */ s("div", { className: "fds-stack", children: [
    /* @__PURE__ */ s("div", { className: "fds-between", children: [
      /* @__PURE__ */ s("div", { className: "fds-stack", style: { gap: 4 }, children: [
        /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: l, children: "← All engagements" }),
        /* @__PURE__ */ e("h2", { className: "fds-title", style: { fontSize: 20 }, children: d.customer }),
        /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", children: d.dir })
      ] }),
      /* @__PURE__ */ s("div", { className: "fds-row", children: [
        /* @__PURE__ */ e(b, { primary: !0, busy: N === "kickoff", onClick: () => void R(null), children: "Start build session" }),
        /* @__PURE__ */ e(b, { busy: N === "rerender", onClick: () => void j(), title: "Render again from state/intention.json", children: "Re-render" }),
        /* @__PURE__ */ e(b, { danger: !0, onClick: () => void P(), children: "Forget" })
      ] })
    ] }),
    o && /* @__PURE__ */ e("div", { className: "fds-banner warn", children: o }),
    d.notes && /* @__PURE__ */ e("p", { style: { margin: 0 }, children: d.notes }),
    /* @__PURE__ */ s("div", { className: "fds-chips", children: [
      d.industry && /* @__PURE__ */ e("span", { className: "fds-rule", children: U[d.industry] ?? d.industry }),
      d.regulated && /* @__PURE__ */ e("span", { className: "fds-rule", children: "regulated" }),
      (d.goals ?? []).map((t) => /* @__PURE__ */ e("span", { className: "fds-rule", children: Q[t] ?? t }, t)),
      (d.lenses ?? []).map((t) => /* @__PURE__ */ e("span", { className: "fds-rule hit", children: t }, t))
    ] }),
    /* @__PURE__ */ s("div", { className: "fds-split", children: [
      /* @__PURE__ */ s("div", { className: "fds-stack", children: [
        /* @__PURE__ */ s("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "AI-DLC progress" }),
          /* @__PURE__ */ e("div", { className: "fds-phases", children: W.map((t) => {
            const y = k?.phases?.find((A) => A.phase === t)?.files ?? 0, z = k?.activePhase === t, C = W.indexOf(t), S = k?.activePhase ? W.indexOf(k.activePhase) > C : !1;
            return /* @__PURE__ */ s("div", { className: `fds-phase ${z ? "active" : ""} ${S ? "done" : ""}`, children: [
              /* @__PURE__ */ e("div", { style: { textTransform: "capitalize", fontWeight: 600 }, children: t }),
              /* @__PURE__ */ e("div", { className: "fds-muted fds-small", children: y ? `${y} artifact${y === 1 ? "" : "s"}` : "not started" })
            ] }, t);
          }) }),
          /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { marginTop: 8 }, children: k?.started ? `aidlc-state.md: ${k.stages.checked}/${k.stages.total} stages checked${k.currentStage ? ` · current: ${k.currentStage}` : ""}` : "aidlc-docs/ appears once Inception starts writing requirements." })
        ] }),
        /* @__PURE__ */ s("section", { className: "fds-card", children: [
          /* @__PURE__ */ s("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "Delivery steps" }),
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: "Each opens a chat in this folder with the prompt staged" })
          ] }),
          /* @__PURE__ */ s("div", { className: "fds-steps", children: [
            I.length === 0 && /* @__PURE__ */ e("p", { className: "fds-muted", children: "No delivery commands found in .kiro/skills/." }),
            M.map((t, y) => O(t, String(y + 1)))
          ] }),
          D.length > 0 && /* @__PURE__ */ s("details", { style: { marginTop: 8 }, children: [
            /* @__PURE__ */ s("summary", { className: "fds-muted fds-small", style: { cursor: "pointer" }, children: [
              D.length,
              " more skills from the active programs"
            ] }),
            /* @__PURE__ */ e("div", { className: "fds-steps", children: D.map((t) => O(t, "·")) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ s("div", { className: "fds-stack", children: [
        /* @__PURE__ */ s("section", { className: "fds-card", children: [
          /* @__PURE__ */ s("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "Exit criteria" }),
            /* @__PURE__ */ s("span", { className: "fds-small fds-muted", children: [
              F,
              "/",
              L.length,
              " checkable met"
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-bar", "aria-hidden": !0, children: /* @__PURE__ */ e("span", { style: { width: `${L.length ? F / L.length * 100 : 0}%` } }) }),
          /* @__PURE__ */ e("div", { style: { marginTop: 8 }, children: B.map((t) => /* @__PURE__ */ s("div", { className: "fds-crit", children: [
            /* @__PURE__ */ e("span", { "aria-label": t.status, title: t.status, children: t.status === "met" ? "✅" : t.status === "open" ? "⬜" : "🔸" }),
            /* @__PURE__ */ s("div", { children: [
              /* @__PURE__ */ e("div", { children: t.description || t.id }),
              /* @__PURE__ */ s("div", { className: "fds-muted fds-small", children: [
                t.program,
                " · ",
                t.check,
                t.target ? /* @__PURE__ */ s("span", { className: "fds-mono", children: [
                  " ",
                  t.target
                ] }) : null
              ] })
            ] })
          ] }, `${t.program}:${t.id}`)) })
        ] }),
        /* @__PURE__ */ s("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "Decision log" }),
          /* @__PURE__ */ e("div", { className: "fds-history", children: (d.history ?? []).slice().reverse().map((t, y) => /* @__PURE__ */ s("div", { className: "fds-hrow", children: [
            /* @__PURE__ */ e("span", { className: "fds-muted", children: ge(t.ts) }),
            /* @__PURE__ */ e("span", { children: ve(t) })
          ] }, `${t.ts}-${y}`)) })
        ] }),
        (d.sessions ?? []).length > 0 && /* @__PURE__ */ s("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "Sessions" }),
          (d.sessions ?? []).map((t) => /* @__PURE__ */ s("div", { className: "fds-between", style: { padding: "4px 0" }, children: [
            /* @__PURE__ */ e("span", { children: t.title || t.slotKey }),
            /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => w({ slotKey: t.slotKey }), children: "Open" })
          ] }, t.slotKey))
        ] }),
        d.readme && /* @__PURE__ */ s("details", { className: "fds-card", children: [
          /* @__PURE__ */ e("summary", { style: { cursor: "pointer" }, children: "Engagement README" }),
          /* @__PURE__ */ e("pre", { className: "fds-pre", style: { marginTop: 8 }, children: d.readme })
        ] })
      ] })
    ] })
  ] });
}
function ye(a) {
  if (!a) return "no activity yet";
  const r = Math.max(0, (Date.now() - new Date(a).getTime()) / 1e3);
  return r < 90 ? "just now" : r < 5400 ? `${Math.round(r / 60)} min ago` : r < 129600 ? `${Math.round(r / 3600)} h ago` : `${Math.round(r / 86400)} d ago`;
}
function Ne({ items: a, onOpen: r, onNew: l }) {
  return a.length === 0 ? /* @__PURE__ */ e(
    ne,
    {
      icon: /* @__PURE__ */ e("span", { style: { fontSize: 32 }, "aria-hidden": !0, children: "🧭" }),
      title: "No engagements yet",
      subtitle: "Pick any project folder, describe the customer in one sentence, and FDE Studio renders a governed FDE harness into it.",
      action: /* @__PURE__ */ e(b, { primary: !0, onClick: l, children: "New engagement" })
    }
  ) : /* @__PURE__ */ e("div", { className: "fds-grid", children: a.map((i) => {
    const d = i.criteria, g = d && d.total ? Math.round(d.met / d.total * 100) : 0;
    return /* @__PURE__ */ s(
      "div",
      {
        className: "fds-card clickable fds-stack",
        role: "button",
        tabIndex: 0,
        onClick: () => r(i.id),
        onKeyDown: (u) => {
          (u.key === "Enter" || u.key === " ") && (u.preventDefault(), r(i.id));
        },
        "aria-label": `Open engagement ${i.customer ?? i.folderName}`,
        children: [
          /* @__PURE__ */ s("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-title", children: i.customer ?? i.folderName }),
            i.missing ? /* @__PURE__ */ e("span", { className: "fds-rule", children: "folder missing" }) : /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: ye(i.lastActivity) })
          ] }),
          /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", title: i.dir, style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: i.dir }),
          !i.missing && /* @__PURE__ */ s(se, { children: [
            /* @__PURE__ */ s("div", { className: "fds-chips", children: [
              i.industry && /* @__PURE__ */ e("span", { className: "fds-rule", children: U[i.industry] ?? i.industry }),
              i.regulated && /* @__PURE__ */ e("span", { className: "fds-rule", children: "regulated" }),
              /* @__PURE__ */ s("span", { className: "fds-rule", children: [
                i.programs?.length ?? 0,
                " programs"
              ] }),
              (i.lenses ?? []).map((u) => /* @__PURE__ */ e("span", { className: "fds-rule hit", children: u }, u))
            ] }),
            /* @__PURE__ */ s("div", { className: "fds-stack", style: { gap: 4 }, children: [
              /* @__PURE__ */ s("div", { className: "fds-between fds-small", children: [
                /* @__PURE__ */ s("span", { children: [
                  "AI-DLC: ",
                  /* @__PURE__ */ e("strong", { style: { textTransform: "capitalize" }, children: i.aidlc?.activePhase ?? "not started" })
                ] }),
                /* @__PURE__ */ s("span", { className: "fds-muted", children: [
                  "exit criteria ",
                  d?.met ?? 0,
                  "/",
                  d?.total ?? 0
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
function xe({ client: a, value: r, onChange: l }) {
  const [i, d] = h(null), [g, u] = h(null), [m, N] = h(r), v = K(
    async (o) => {
      u(null);
      try {
        d(await a.folders(o));
      } catch (c) {
        u(E(c));
      }
    },
    [a]
  );
  return T(() => {
    v(void 0);
  }, [v]), T(() => N(r), [r]), /* @__PURE__ */ s("div", { className: "fds-stack", children: [
    /* @__PURE__ */ s("div", { className: "fds-row", style: { flexWrap: "nowrap" }, children: [
      /* @__PURE__ */ e(
        X,
        {
          "aria-label": "Project folder path",
          placeholder: "/Users/you/Projects/my-repo",
          value: m,
          onChange: (o) => N(o.target.value),
          onKeyDown: (o) => {
            o.key === "Enter" && l(m.trim());
          },
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e(b, { onClick: () => l(m.trim()), disabled: !m.trim(), children: "Use path" })
    ] }),
    i && /* @__PURE__ */ s("div", { className: "fds-stack", style: { gap: 6 }, children: [
      /* @__PURE__ */ s("div", { className: "fds-between fds-small", children: [
        /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", title: i.dir, children: i.dir }),
        i.parent && /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => void v(i.parent ?? void 0), children: "↑ Up" })
      ] }),
      /* @__PURE__ */ s("div", { className: "fds-folders", role: "list", "aria-label": "Folders", children: [
        i.folders.length === 0 && /* @__PURE__ */ e("div", { className: "fds-folder fds-muted", children: "No sub-folders" }),
        i.folders.map((o) => /* @__PURE__ */ s("div", { role: "listitem", className: "fds-row", style: { gap: 0, flexWrap: "nowrap" }, children: [
          /* @__PURE__ */ s(
            "button",
            {
              className: "fds-folder",
              "aria-pressed": r === o.path,
              onClick: () => l(o.path),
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
function J(a) {
  return String(a.id ?? a.lensId ?? JSON.stringify(a));
}
function ke({ resolution: a, compact: r = !1 }) {
  return /* @__PURE__ */ s("div", { className: "fds-stack", children: [
    /* @__PURE__ */ s("div", { className: "fds-row", children: [
      /* @__PURE__ */ s("strong", { children: [
        a.active.length,
        " programs active"
      ] }),
      a.lenses.map((l) => /* @__PURE__ */ s("span", { className: "fds-chip", "aria-pressed": "true", role: "note", children: [
        "Lens: ",
        J(l).replace(/-lens$/, "")
      ] }, J(l))),
      a.lenses.length === 0 && /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: "No industry lens" })
    ] }),
    /* @__PURE__ */ e("div", { role: "list", "aria-label": "Active programs", children: a.active.map((l) => /* @__PURE__ */ s("div", { className: "fds-prog", role: "listitem", children: [
      /* @__PURE__ */ e("span", { className: "fds-score", title: "Activation weight", children: l.score }),
      /* @__PURE__ */ s("div", { style: { minWidth: 0 }, children: [
        /* @__PURE__ */ s("div", { children: [
          /* @__PURE__ */ e("strong", { children: l.name }),
          " ",
          /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: l.id })
        ] }),
        !r && /* @__PURE__ */ e("div", { className: "fds-chips", style: { marginTop: 4 }, children: l.trace.filter((i) => i.matched).map((i) => /* @__PURE__ */ s("span", { className: "fds-rule hit", title: `weight ${i.weight}`, children: [
          "✓ ",
          i.when
        ] }, i.when)) }),
        /* @__PURE__ */ s("div", { className: "fds-muted fds-small", style: { marginTop: 2 }, children: [
          l.skills,
          " skills · ",
          l.steering,
          " steering · ",
          l.exitCriteria.length,
          " exit criteria"
        ] })
      ] })
    ] }, l.id)) }),
    a.inactive.length > 0 && /* @__PURE__ */ s("details", { children: [
      /* @__PURE__ */ s("summary", { className: "fds-muted fds-small", style: { cursor: "pointer" }, children: [
        a.inactive.length,
        " program",
        a.inactive.length === 1 ? "" : "s",
        " stay dark"
      ] }),
      a.inactive.map((l) => /* @__PURE__ */ s("div", { className: "fds-prog", children: [
        /* @__PURE__ */ e("span", { className: "fds-score off", children: "–" }),
        /* @__PURE__ */ s("div", { children: [
          /* @__PURE__ */ s("div", { children: [
            /* @__PURE__ */ e("strong", { children: l.name }),
            " ",
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: l.id })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-chips", style: { marginTop: 4 }, children: l.rules.map((i) => /* @__PURE__ */ s("span", { className: "fds-rule", title: `weight ${i.weight}, not matched`, children: [
            "✗ ",
            i.when
          ] }, i.when)) })
        ] })
      ] }, l.id))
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
function $e(a, r) {
  return a.length === r.length && a.every((l) => r.includes(l));
}
function Ce({
  client: a,
  catalog: r,
  onCreated: l,
  onCancel: i,
  onOpenExisting: d
}) {
  const [g, u] = h(""), [m, N] = h(null), [v, o] = h(null), [c, w] = h(ue), [p, R] = h(["kiro"]), [j, P] = h(null), [I, M] = h(null), [D, O] = h(!1), [B, k] = h(null), [L, F] = h(!1), t = ae(0);
  T(() => {
    N(null), o(null), F(!1), g && a.preflight(g).then((n) => {
      N(n), w((f) => f.customer ? f : { ...f, customer: q(n.folderName) });
    }).catch((n) => o(E(n)));
  }, [a, g]), T(() => {
    const n = ++t.current;
    if (!c.customer || c.goals.length === 0) {
      P(null), M(c.goals.length === 0 ? "Pick at least one goal" : null);
      return;
    }
    const f = setTimeout(() => {
      a.preview(c).then((x) => {
        t.current === n && (P(x.resolution), M(null));
      }).catch((x) => {
        t.current === n && (P(null), M(E(x)));
      });
    }, 250);
    return () => clearTimeout(f);
  }, [a, c]);
  const y = G(() => _.find((n) => $e(n.goals, c.goals))?.id ?? null, [c.goals]), z = G(() => new Set(r.lenses.map((n) => n.industry)), [r]), C = (n, f) => w((x) => ({ ...x, [n]: f })), S = (n) => w((f) => ({ ...f, goals: f.goals.includes(n) ? f.goals.filter((x) => x !== n) : [...f.goals, n] })), A = (n) => R((f) => f.includes(n) ? f.length > 1 ? f.filter((x) => x !== n) : f : [...f, n]), ee = !!g && !!m && !!j && !D && p.length > 0;
  async function V(n) {
    O(!0), k(null);
    try {
      const f = await a.create(g, c, p, n);
      l(f.engagement.id);
    } catch (f) {
      oe(f) === "engagement_exists" ? F(!0) : k(E(f));
    } finally {
      O(!1);
    }
  }
  return /* @__PURE__ */ s("div", { className: "fds-split", children: [
    /* @__PURE__ */ s("div", { className: "fds-stack", children: [
      /* @__PURE__ */ s("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step1", children: [
        /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step1", children: "1 · Project folder" }),
        /* @__PURE__ */ e(xe, { client: a, value: g, onChange: u }),
        v && /* @__PURE__ */ e("div", { className: "fds-banner err", children: v }),
        m && /* @__PURE__ */ s("div", { className: "fds-chips", "aria-label": "Folder check", children: [
          /* @__PURE__ */ e("span", { className: "fds-rule", children: m.folderName }),
          /* @__PURE__ */ e("span", { className: `fds-rule ${m.git ? "hit" : ""}`, children: m.git ? "git repo" : "no git" }),
          m.empty && /* @__PURE__ */ e("span", { className: "fds-rule", children: "empty" }),
          m.kiroDir && /* @__PURE__ */ e("span", { className: "fds-rule", children: "has .kiro/" }),
          m.aidlcDocs && /* @__PURE__ */ e("span", { className: "fds-rule", children: "has aidlc-docs/" }),
          m.readme === "project" && /* @__PURE__ */ e("span", { className: "fds-rule", children: "README kept → kit writes FDE-README.md" })
        ] }),
        m?.existingEngagement && /* @__PURE__ */ s("div", { className: "fds-banner warn fds-between", children: [
          /* @__PURE__ */ e("span", { children: "This folder already holds an FDE engagement." }),
          m.registeredId ? /* @__PURE__ */ e(b, { onClick: () => d(m.registeredId), children: "Open it" }) : /* @__PURE__ */ e(
            b,
            {
              onClick: async () => {
                try {
                  const n = await a.importDir(g);
                  d(n.engagement.id);
                } catch (n) {
                  o(E(n));
                }
              },
              children: "Import it"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ s("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step2", children: [
        /* @__PURE__ */ s("div", { className: "fds-between", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step2", style: { margin: 0 }, children: "2 · Intention" }),
          /* @__PURE__ */ s("label", { className: "fds-row fds-small fds-muted", style: { gap: 6 }, children: [
            "Start from",
            /* @__PURE__ */ s(
              "select",
              {
                className: "fds-select",
                style: { width: "auto" },
                value: "",
                onChange: (n) => {
                  const f = Y.find((x) => x.label === n.target.value);
                  f && w({ ...f.draft, customer: c.customer || f.draft.customer });
                },
                children: [
                  /* @__PURE__ */ e("option", { value: "", children: "a workshop example…" }),
                  Y.map((n) => /* @__PURE__ */ e("option", { children: n.label }, n.label))
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ s("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-notes", children: "What does the customer need? (one or two sentences)" }),
          /* @__PURE__ */ e(
            "textarea",
            {
              id: "fds-notes",
              className: "fds-textarea",
              placeholder: "A multi-agent system where a supervisor agent coordinates specialist agents on Amazon Bedrock AgentCore to …",
              value: c.notes,
              onChange: (n) => C("notes", n.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ s("div", { className: "fds-row", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ s("div", { className: "fds-field", style: { flex: "1 1 200px" }, children: [
            /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-customer", children: "Customer id (kebab-case)" }),
            /* @__PURE__ */ e(X, { id: "fds-customer", value: c.customer, onChange: (n) => C("customer", q(n.target.value)), placeholder: "any-bank" })
          ] }),
          /* @__PURE__ */ s("div", { className: "fds-field", style: { flex: "1 1 200px" }, children: [
            /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-industry", children: "Industry" }),
            /* @__PURE__ */ e(
              "select",
              {
                id: "fds-industry",
                className: "fds-select",
                value: c.industry,
                onChange: (n) => {
                  const f = n.target.value;
                  w((x) => ({ ...x, industry: f, regulated: he.has(f) }));
                },
                children: r.industries.map((n) => /* @__PURE__ */ s("option", { value: n, children: [
                  U[n] ?? n,
                  z.has(n) ? "  · lens" : ""
                ] }, n))
              }
            )
          ] }),
          /* @__PURE__ */ s("div", { className: "fds-field", children: [
            /* @__PURE__ */ e("span", { className: "fds-label", id: "fds-reg", children: "Regulated" }),
            /* @__PURE__ */ e(ie, { checked: c.regulated, onChange: (n) => C("regulated", n), label: "Regulated", describedBy: "fds-reg" })
          ] })
        ] }),
        /* @__PURE__ */ s("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("span", { className: "fds-label", children: "Delivery tier" }),
          /* @__PURE__ */ s("div", { className: "fds-row", children: [
            /* @__PURE__ */ e("div", { className: "fds-seg", role: "group", "aria-label": "Delivery tier", children: _.map((n) => /* @__PURE__ */ e("button", { "aria-pressed": y === n.id, onClick: () => C("goals", [...n.goals]), title: n.hint, children: n.label }, n.id)) }),
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: _.find((n) => n.id === y)?.hint ?? "Custom goal set" })
          ] })
        ] }),
        /* @__PURE__ */ s("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("span", { className: "fds-label", children: "Goals" }),
          /* @__PURE__ */ e("div", { className: "fds-chips", role: "group", "aria-label": "Goals", children: r.goals.map((n) => /* @__PURE__ */ e("button", { className: "fds-chip", "aria-pressed": c.goals.includes(n), onClick: () => S(n), children: Q[n] ?? n }, n)) })
        ] }),
        /* @__PURE__ */ s("div", { className: "fds-row", children: [
          /* @__PURE__ */ s("div", { className: "fds-field", style: { flex: "1 1 220px" }, children: [
            /* @__PURE__ */ s("label", { className: "fds-label", htmlFor: "fds-aim", children: [
              "AI maturity (AIM tier): ",
              c.aimTier
            ] }),
            /* @__PURE__ */ e("input", { id: "fds-aim", type: "range", min: 1, max: 5, step: 1, value: c.aimTier, onChange: (n) => C("aimTier", Number(n.target.value)) })
          ] }),
          /* @__PURE__ */ s("div", { className: "fds-field", style: { flex: "1 1 260px" }, children: [
            /* @__PURE__ */ e("span", { className: "fds-label", children: "Render for" }),
            /* @__PURE__ */ e("div", { className: "fds-chips", role: "group", "aria-label": "Render targets", children: r.targets.map((n) => /* @__PURE__ */ e("button", { className: "fds-chip", "aria-pressed": p.includes(n), onClick: () => A(n), children: we[n] ?? n }, n)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s("div", { className: "fds-stack", style: { position: "sticky", top: 0 }, children: [
      /* @__PURE__ */ s("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step3", "aria-live": "polite", children: [
        /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step3", children: "3 · What the kit will activate" }),
        !c.customer && /* @__PURE__ */ e("p", { className: "fds-muted fds-small", children: "Pick a folder or enter a customer id to see the resolution." }),
        I && /* @__PURE__ */ e("div", { className: "fds-banner err", children: I }),
        j && /* @__PURE__ */ e(ke, { resolution: j })
      ] }),
      /* @__PURE__ */ s("section", { className: "fds-card fds-stack", children: [
        B && /* @__PURE__ */ e("div", { className: "fds-banner err", children: B }),
        L && /* @__PURE__ */ s("div", { className: "fds-banner warn fds-stack", children: [
          /* @__PURE__ */ s("span", { children: [
            "This folder already has an engagement. Re-rendering replaces its intention with this one; files you edited by hand go to",
            /* @__PURE__ */ e("span", { className: "fds-mono", children: " .fde-conflict/" }),
            " instead of being overwritten."
          ] }),
          /* @__PURE__ */ s("div", { className: "fds-row", children: [
            /* @__PURE__ */ e(b, { danger: !0, onClick: () => void V(!0), busy: D, children: "Re-render with this intention" }),
            /* @__PURE__ */ e(b, { onClick: () => F(!1), children: "Keep the existing one" })
          ] })
        ] }),
        /* @__PURE__ */ s("div", { className: "fds-between", children: [
          /* @__PURE__ */ e(b, { onClick: i, children: "Cancel" }),
          /* @__PURE__ */ e(b, { primary: !0, disabled: !ee, busy: D, onClick: () => void V(!1), children: "Render harness into folder" })
        ] }),
        /* @__PURE__ */ s("p", { className: "fds-muted fds-small", style: { margin: 0 }, children: [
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
  const a = "fde-studio-styles";
  if (document.getElementById(a)) return;
  const r = document.createElement("style");
  r.id = a, r.textContent = Ee, document.head.appendChild(r);
}
Se();
function De() {
  if (typeof window > "u") return { kind: "list" };
  const a = new URLSearchParams(window.location.search), r = a.get("engagement");
  return r && /^[A-Za-z0-9-]{1,64}$/.test(r) ? { kind: "detail", id: r } : a.get("view") === "new" ? { kind: "new" } : { kind: "list" };
}
function Ae(a) {
  if (typeof window > "u") return;
  const r = new URL(window.location.href);
  r.searchParams.delete("engagement"), r.searchParams.delete("view"), a.kind === "detail" && r.searchParams.set("engagement", a.id), a.kind === "new" && r.searchParams.set("view", "new"), window.history.replaceState(window.history.state, "", r);
}
function Le() {
  const a = te(), r = G(() => ce(a), [a]), [l, i] = h(De), [d, g] = h(null), [u, m] = h(null), [N, v] = h(null), o = K((p) => {
    i(p), Ae(p);
  }, []), c = K(async () => {
    try {
      const [p, R] = await Promise.all([r.catalog(), r.list()]);
      g(p), m(R.engagements), v(null);
    } catch (p) {
      v(E(p));
    }
  }, [r]);
  T(() => {
    c();
  }, [c]), T(() => {
    l.kind === "list" && c();
  }, [l, c]);
  const w = d ? `FDE Delivery Kit ${d.kit.version} · ${d.programs.length} programs · ${d.lenses.length} industry lenses · AI-DLC built in` : "Turn one sentence into a governed FDE harness, in any project";
  return /* @__PURE__ */ s("div", { className: "fds", children: [
    /* @__PURE__ */ e(
      le,
      {
        title: "FDE Studio",
        subtitle: w,
        actions: l.kind === "list" ? /* @__PURE__ */ e(b, { primary: !0, onClick: () => o({ kind: "new" }), disabled: !d, children: "New engagement" }) : void 0
      }
    ),
    /* @__PURE__ */ s("div", { className: "fds-body", children: [
      N && /* @__PURE__ */ s("div", { className: "fds-banner err fds-between", role: "alert", children: [
        /* @__PURE__ */ s("span", { children: [
          "FDE Studio's backend did not answer: ",
          N
        ] }),
        /* @__PURE__ */ e(b, { onClick: () => void c(), children: "Retry" })
      ] }),
      l.kind === "list" && u && /* @__PURE__ */ e(Ne, { items: u, onOpen: (p) => o({ kind: "detail", id: p }), onNew: () => o({ kind: "new" }) }),
      l.kind === "list" && !u && !N && /* @__PURE__ */ e("p", { className: "fds-muted", children: "Loading…" }),
      l.kind === "new" && d && /* @__PURE__ */ e(
        Ce,
        {
          client: r,
          catalog: d,
          onCreated: (p) => o({ kind: "detail", id: p }),
          onOpenExisting: (p) => o({ kind: "detail", id: p }),
          onCancel: () => o({ kind: "list" })
        }
      ),
      l.kind === "detail" && /* @__PURE__ */ e(be, { client: r, id: l.id, onBack: () => o({ kind: "list" }), onForgotten: () => o({ kind: "list" }) })
    ] })
  ] });
}
export {
  Le as default
};
