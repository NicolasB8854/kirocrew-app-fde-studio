import { jsxs as t, jsx as e, Fragment as ae } from "react/jsx-runtime";
import { useState as g, useEffect as I, useMemo as W, useCallback as q, useRef as re } from "react";
import { useChatLauncher as ie, useAppApi as le, useNavBadge as de } from "@kirocrew/app-sdk";
import { Btn as C, Input as G, EmptyState as oe, Toggle as ce, PageHeader as fe } from "@kirocrew/app-sdk/ui";
const me = "fde-studio", T = `/apps/${me}/api`;
function P(s) {
  const n = s?.body;
  if (typeof n == "string")
    try {
      const i = JSON.parse(n);
      if (i?.message) return String(i.message);
    } catch {
    }
  return s instanceof Error ? s.message : String(s);
}
function ee(s) {
  const n = s?.body;
  if (typeof n != "string") return null;
  try {
    return JSON.parse(n)?.error ?? null;
  } catch {
    return null;
  }
}
const V = (s) => `?dir=${encodeURIComponent(s)}`;
function pe(s) {
  return {
    catalog: () => s.get(`${T}/catalog`),
    preview: (n) => s.post(`${T}/preview`, { intention: n }),
    folders: (n) => s.get(`${T}/fs${n ? V(n) : ""}`),
    preflight: (n) => s.get(`${T}/preflight${V(n)}`),
    list: () => s.get(`${T}/engagements`),
    get: (n) => s.get(`${T}/engagements/${n}`),
    create: (n, i, r, l = !1) => s.post(`${T}/engagements`, { dir: n, intention: i, targets: r, allowExisting: l }),
    importDir: (n) => s.post(`${T}/engagements/import`, { dir: n }),
    rerender: (n, i) => s.post(`${T}/engagements/${n}/rerender`, { targets: i }),
    answer: (n, i, r, l) => s.post(`${T}/engagements/${n}/answers`, {
      file: i,
      sha: r,
      answers: l
    }),
    forget: (n) => s.del(`${T}/engagements/${n}`),
    rememberSession: (n, i, r) => s.post(`${T}/engagements/${n}/session`, { slotKey: i, title: r }),
    /** A new chat session scoped to the engagement's folder. */
    createSession: (n, i, r) => s.post("/api/chat/slots", { name: n, title: i, project: r })
  };
}
const se = (s) => [
  `This chat is scoped to the FDE engagement in \`${s}\`.`,
  "Before you start:",
  `- Call the fde-kit MCP tool \`fde_get_engagement_context\` with engagementDir "${s}" to load the engagement (intention, active programs, current stage).`,
  "- Read `.fde-manifest.json` and consult the layer references it lists (via `fde_get_skill` with `file`) before you write any design or code. Do not generate AWS patterns from memory.",
  "- The steering files under `.kiro/steering/` apply to everything you do here.",
  "- Stop at every approval gate, question file or confirmation the skill or AI-DLC defines, and wait for my answer. Never approve a gate on my behalf."
].join(`
`);
function he(s, n) {
  return [
    `Run the FDE delivery step \`${n.command}\` (${n.name}) for customer "${s.customer}".`,
    "",
    se(s.dir),
    "",
    `The step is defined in \`${n.skillPath}\`. Read that file completely and follow it exactly.`,
    "When the step is done, summarise what was produced (with file paths) and name the next delivery step."
  ].join(`
`);
}
function ue(s, n) {
  return [
    `I answered the AI-DLC questions in ${n.map((i) => `\`${i}\``).join(", ")} for customer "${s.customer}".`,
    "",
    `Read the answers from the file${n.length === 1 ? "" : "s"}, check them for ambiguities or contradictions as the AI-DLC rules require, log them in \`aidlc-docs/audit.md\`, and continue the current stage.`,
    "If anything is unclear, add follow-up questions to a question file and stop again; do not ask in the chat."
  ].join(`
`);
}
function ge(s, n) {
  const i = n.map((l) => `${l.command}`).join(" → "), r = n[0];
  return [
    `Let's run the FDE engagement for customer "${s.customer}" in this project.`,
    "",
    se(s.dir),
    "",
    `The delivery flow rendered for this engagement is: ${i || "(no delivery commands found)"}.`,
    r ? `Start with \`${r.command}\`: read \`${r.skillPath}\` and follow it.` : "Describe the active orchestration first, then propose where to start.",
    "Work one step at a time and tell me which step comes next before you move on."
  ].join(`
`);
}
function ve(s, n) {
  const i = (n ?? "kickoff").replace(/^\//, "").replace(/[^A-Za-z0-9-]+/g, "-").slice(0, 40);
  return `fde-${s}-${i}-${Date.now().toString(36)}`;
}
function te(s) {
  return /^other\b/i.test(s);
}
function be(s) {
  const n = s.answer.trim();
  if (!n) return { key: "", text: "" };
  const i = n.match(/^([A-Z])(?:\)|\b)\s*[:\-–]?\s*(.*)$/);
  return i && s.options.some((r) => r.key === i[1]) ? { key: i[1], text: i[2] ?? "" } : { key: s.options.length ? "" : "__text", text: n };
}
function Y(s, n, i) {
  if (!s.options.length || n === "__text") return i.trim();
  const r = s.options.find((l) => l.key === n);
  return r ? te(r.label) && i.trim() ? `${n}: ${i.trim()}` : n : "";
}
function ye({
  file: s,
  onSave: n
}) {
  const i = W(() => Object.fromEntries(s.questions.map((c) => [c.index, be(c)])), [s]), [r, l] = g(i), [w, v] = g(!1), [h, N] = g(!1);
  I(() => l(i), [i]);
  const b = s.questions.filter((c) => Y(c, r[c.index]?.key ?? "", r[c.index]?.text ?? "") !== c.answer.trim()), f = s.questions.filter((c) => h || !c.answered);
  async function m() {
    v(!0);
    try {
      const c = {};
      for (const u of b) c[u.index] = Y(u, r[u.index].key, r[u.index].text);
      await n(c);
    } finally {
      v(!1);
    }
  }
  return /* @__PURE__ */ t("div", { className: "fds-stack", style: { gap: 14 }, children: [
    f.map((c) => {
      const u = r[c.index] ?? { key: "", text: "" }, o = ($) => l((L) => ({ ...L, [c.index]: { ...u, ...$ } })), y = c.options.find(($) => $.key === u.key), k = `${s.path}#${c.index}`;
      return /* @__PURE__ */ t("fieldset", { className: "fds-q", "aria-describedby": `${k}-text`, children: [
        /* @__PURE__ */ t("legend", { className: "fds-q-title", children: [
          c.title,
          c.answered && /* @__PURE__ */ t("span", { className: "fds-rule hit", style: { marginLeft: 8 }, children: [
            "answered: ",
            c.answer
          ] })
        ] }),
        c.text && /* @__PURE__ */ e("p", { id: `${k}-text`, style: { margin: "0 0 8px" }, children: c.text }),
        c.options.length > 0 ? /* @__PURE__ */ t("div", { className: "fds-stack", style: { gap: 4 }, children: [
          c.options.map(($) => /* @__PURE__ */ t("label", { className: "fds-opt", children: [
            /* @__PURE__ */ e("input", { type: "radio", name: k, value: $.key, checked: u.key === $.key, onChange: () => o({ key: $.key }) }),
            /* @__PURE__ */ t("span", { children: [
              /* @__PURE__ */ t("strong", { children: [
                $.key,
                ")"
              ] }),
              " ",
              $.label
            ] })
          ] }, $.key)),
          y && te(y.label) && /* @__PURE__ */ e(G, { "aria-label": `${c.title}: describe your answer`, placeholder: "Describe your answer", value: u.text, onChange: ($) => o({ text: $.target.value }) })
        ] }) : /* @__PURE__ */ e(G, { "aria-label": `${c.title}: answer`, placeholder: "Your answer", value: u.text, onChange: ($) => o({ key: "__text", text: $.target.value }) })
      ] }, c.index);
    }),
    /* @__PURE__ */ t("div", { className: "fds-between", children: [
      s.total > s.open ? /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => N((c) => !c), children: h ? "Hide answered questions" : `Show ${s.total - s.open} answered` }) : /* @__PURE__ */ e("span", {}),
      /* @__PURE__ */ t(C, { primary: !0, disabled: b.length === 0, busy: w, onClick: () => void m(), children: [
        "Save ",
        b.length || "",
        " answer",
        b.length === 1 ? "" : "s",
        " to file"
      ] })
    ] })
  ] });
}
function xe({
  files: s,
  onAnswer: n,
  onContinue: i,
  continueBusy: r
}) {
  const [l, w] = g([]), [v, h] = g(null), N = s.filter((o) => o.open > 0), b = s.filter((o) => o.open === 0), [f, m] = g(N[0]?.path ?? null);
  I(() => {
    s.some((o) => o.path === f) || m(N[0]?.path ?? null);
  }, [s, f, N]);
  async function c(o, y) {
    h(null);
    try {
      await n(o, y), w((k) => k.includes(o.path) ? k : [...k, o.path]);
    } catch (k) {
      h(ee(k) === "file_changed" ? "AI-DLC changed this file meanwhile. It was reloaded; check your answers and save again." : P(k));
    }
  }
  if (s.length === 0) return null;
  const u = N.reduce((o, y) => o + y.open, 0);
  return /* @__PURE__ */ t("section", { className: `fds-card fds-stack ${u ? "fds-attn" : ""}`, "aria-labelledby": "fds-waiting", children: [
    /* @__PURE__ */ t("div", { className: "fds-between", children: [
      /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-waiting", style: { margin: 0 }, children: u ? `Waiting on you · ${u} open question${u === 1 ? "" : "s"}` : "AI-DLC questions · all answered" }),
      l.length > 0 && /* @__PURE__ */ e(C, { primary: !0, busy: r, onClick: () => i(l), children: "Tell AI-DLC to continue" })
    ] }),
    /* @__PURE__ */ t("p", { className: "fds-muted fds-small", style: { margin: 0 }, children: [
      "AI-DLC asks in question files, never in the chat. Answers are written after the file's ",
      /* @__PURE__ */ e("span", { className: "fds-mono", children: "[Answer]:" }),
      " tags, exactly as if you typed them; nothing else in the file changes."
    ] }),
    v && /* @__PURE__ */ e("div", { className: "fds-banner err", children: v }),
    [...N, ...b].map((o) => /* @__PURE__ */ t(
      "details",
      {
        className: "fds-qfile",
        open: f === o.path,
        onToggle: (y) => {
          y.currentTarget.open ? m(o.path) : f === o.path && m(null);
        },
        children: [
          /* @__PURE__ */ t("summary", { className: "fds-between", style: { cursor: "pointer" }, children: [
            /* @__PURE__ */ e("span", { className: "fds-mono", children: o.path.replace(/^aidlc-docs\//, "") }),
            /* @__PURE__ */ e("span", { className: `fds-rule ${o.open ? "" : "hit"}`, children: o.open ? `${o.open}/${o.total} open` : `${o.total} answered` })
          ] }),
          /* @__PURE__ */ e("div", { style: { marginTop: 10 }, children: /* @__PURE__ */ e(ye, { file: o, onSave: (y) => c(o, y) }) })
        ]
      },
      o.path
    ))
  ] });
}
const U = [
  { id: "poc", label: "PoC", hint: "1-2 weeks · AI-DLC + App Builder, governance deferred", goals: ["build", "aidlc", "prototyping"] },
  { id: "mvp", label: "MVP", hint: "3-4 weeks · adds AI-PLC, RAI review, AI Ops when regulated", goals: ["build", "aidlc", "responsible-ai"] },
  {
    id: "production",
    label: "Production",
    hint: "6-8 weeks · all programs, full RAI + compliance gates",
    goals: ["build", "aidlc", "responsible-ai", "ai-operations", "resilience"]
  }
], ne = {
  build: "Build an app",
  aidlc: "AI-DLC lifecycle",
  "responsible-ai": "Responsible AI",
  "ai-operations": "AI Operations",
  prototyping: "Prototyping",
  resilience: "Resilience",
  "gen-ai-rollout": "GenAI rollout",
  other: "Other"
}, Q = {
  "financial-services": "Financial services",
  healthcare: "Healthcare",
  "life-sciences": "Life sciences",
  entertainment: "Games / entertainment",
  "public-sector": "Public sector",
  retail: "Retail",
  manufacturing: "Manufacturing",
  other: "Other"
}, we = /* @__PURE__ */ new Set(["financial-services", "healthcare", "life-sciences", "public-sector"]), J = [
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
], Ne = {
  customer: "",
  notes: "",
  industry: "other",
  regulated: !1,
  goals: ["build", "aidlc"],
  aimTier: 2
};
function Z(s) {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
}
const H = ["inception", "construction", "operations"];
function ke(s) {
  if (!s) return "—";
  const n = new Date(s);
  return Number.isNaN(n.getTime()) ? s : n.toLocaleString();
}
function $e(s) {
  const n = s.detail ?? {};
  if (s.kind === "intention-patched" && Array.isArray(n.fields)) return `Intention patched: ${n.fields.join(", ")}${n.reason ? ` — ${n.reason}` : ""}`;
  if (s.kind === "engagement-created") return `Engagement created (${n.goals?.join(", ") ?? ""})`;
  const i = Object.keys(n);
  return i.length ? `${s.kind}: ${i.slice(0, 4).map((r) => `${r}=${JSON.stringify(n[r]).slice(0, 40)}`).join(" · ")}` : s.kind;
}
function Ce({ client: s, id: n, onBack: i, onForgotten: r }) {
  const [l, w] = g(null), [v, h] = g(null), [N, b] = g(null), [f, m] = g(null), { openChat: c } = ie(), u = q(async () => {
    try {
      w(await s.get(n)), h(null);
    } catch (a) {
      h(P(a));
    }
  }, [s, n]);
  I(() => {
    u();
    const a = setInterval(() => void u(), 15e3);
    return () => clearInterval(a);
  }, [u]);
  async function o(a) {
    if (!l) return;
    const x = l.steps ?? [], A = a ? he(l, a) : ge(l, x);
    await y(a?.command ?? "kickoff", A);
  }
  async function y(a, x) {
    if (!l) return;
    const A = `FDE · ${l.customer} · ${a}`;
    b(a), m(null);
    try {
      const D = await s.createSession(ve(l.id, a), A, l.dir), R = D?.key ?? D?.slot?.key;
      if (!R) throw new Error("The gateway did not return a session key");
      await s.rememberSession(l.id, R, A).catch(() => {
      }), u(), c({ slotKey: R, message: x, autoSend: !1 });
    } catch (D) {
      m(`Could not create a project-scoped session (${P(D)}). Opened a draft chat instead; set its project to ${l.dir}.`), c({ message: x, autoSend: !1 });
    } finally {
      b(null);
    }
  }
  async function k(a, x) {
    try {
      const A = await s.answer(n, a.path, a.sha, x);
      w((D) => D && { ...D, questions: A.questions, openQuestions: A.questions.open });
    } catch (A) {
      throw u(), A;
    }
  }
  function $(a) {
    if (!l) return;
    const x = ue(l, a), A = l.sessions?.[0];
    A ? c({ slotKey: A.slotKey, message: x, autoSend: !1 }) : y("continue", x);
  }
  async function L() {
    b("rerender");
    try {
      const a = await s.rerender(n);
      w(a.engagement), m(`Re-rendered: ${a.render.report.written} files written, ${a.render.report.conflicts.length} conflicts.`);
    } catch (a) {
      m(P(a));
    } finally {
      b(null);
    }
  }
  async function j() {
    window.confirm("Remove this engagement from FDE Studio? Its files in the folder are kept.") && (await s.forget(n), r());
  }
  if (v) return /* @__PURE__ */ e("div", { className: "fds-banner err", children: v });
  if (!l) return /* @__PURE__ */ e("p", { className: "fds-muted", children: "Loading…" });
  if (l.missing)
    return /* @__PURE__ */ t("div", { className: "fds-stack", children: [
      /* @__PURE__ */ t("div", { className: "fds-banner warn", children: [
        "The folder ",
        /* @__PURE__ */ e("span", { className: "fds-mono", children: l.dir }),
        " no longer holds this engagement (moved or deleted)."
      ] }),
      /* @__PURE__ */ t("div", { className: "fds-row", children: [
        /* @__PURE__ */ e(C, { onClick: i, children: "Back" }),
        /* @__PURE__ */ e(C, { danger: !0, onClick: () => void j(), children: "Forget it" })
      ] })
    ] });
  const z = l.steps ?? [], B = z.filter((a) => a.core), O = z.filter((a) => !a.core), _ = (a, x) => /* @__PURE__ */ t("div", { className: "fds-step", children: [
    /* @__PURE__ */ e("span", { className: "fds-dot", children: x }),
    /* @__PURE__ */ t("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ t("div", { children: [
        /* @__PURE__ */ e("span", { className: "fds-mono", children: a.command }),
        " ",
        /* @__PURE__ */ e("strong", { children: a.name })
      ] }),
      /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }, children: a.description })
    ] }),
    /* @__PURE__ */ e(C, { busy: N === a.command, onClick: () => void o(a), "aria-label": `Run ${a.command} in a chat`, children: "Run in chat" })
  ] }, a.command), M = l.exitCriteria ?? [], S = l.aidlc, F = M.filter((a) => a.status === "met" || a.status === "open"), K = F.filter((a) => a.status === "met").length;
  return /* @__PURE__ */ t("div", { className: "fds-stack", children: [
    /* @__PURE__ */ t("div", { className: "fds-between", children: [
      /* @__PURE__ */ t("div", { className: "fds-stack", style: { gap: 4 }, children: [
        /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: i, children: "← All engagements" }),
        /* @__PURE__ */ e("h2", { className: "fds-title", style: { fontSize: 20 }, children: l.customer }),
        /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", children: l.dir })
      ] }),
      /* @__PURE__ */ t("div", { className: "fds-row", children: [
        /* @__PURE__ */ e(C, { primary: !0, busy: N === "kickoff", onClick: () => void o(null), children: "Start build session" }),
        /* @__PURE__ */ e(C, { busy: N === "rerender", onClick: () => void L(), title: "Render again from state/intention.json", children: "Re-render" }),
        /* @__PURE__ */ e(C, { danger: !0, onClick: () => void j(), children: "Forget" })
      ] })
    ] }),
    f && /* @__PURE__ */ e("div", { className: "fds-banner warn", children: f }),
    l.notes && /* @__PURE__ */ e("p", { style: { margin: 0 }, children: l.notes }),
    /* @__PURE__ */ t("div", { className: "fds-chips", children: [
      l.industry && /* @__PURE__ */ e("span", { className: "fds-rule", children: Q[l.industry] ?? l.industry }),
      l.regulated && /* @__PURE__ */ e("span", { className: "fds-rule", children: "regulated" }),
      (l.goals ?? []).map((a) => /* @__PURE__ */ e("span", { className: "fds-rule", children: ne[a] ?? a }, a)),
      (l.lenses ?? []).map((a) => /* @__PURE__ */ e("span", { className: "fds-rule hit", children: a }, a))
    ] }),
    /* @__PURE__ */ e(
      xe,
      {
        files: l.questions?.files ?? [],
        onAnswer: k,
        onContinue: $,
        continueBusy: N === "continue"
      }
    ),
    /* @__PURE__ */ t("div", { className: "fds-split", children: [
      /* @__PURE__ */ t("div", { className: "fds-stack", children: [
        /* @__PURE__ */ t("section", { className: "fds-card", children: [
          /* @__PURE__ */ t("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "AI-DLC progress" }),
            S?.currentStage && /* @__PURE__ */ t("span", { className: "fds-small", children: [
              "Current stage: ",
              /* @__PURE__ */ e("strong", { children: S.currentStage })
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-phases", children: H.map((a) => {
            const x = S?.phases?.find((d) => d.phase === a)?.files ?? 0, A = S?.activePhase === a, D = H.indexOf(a), R = S?.activePhase ? H.indexOf(S.activePhase) > D : !1;
            return /* @__PURE__ */ t("div", { className: `fds-phase ${A ? "active" : ""} ${R ? "done" : ""}`, children: [
              /* @__PURE__ */ e("div", { style: { textTransform: "capitalize", fontWeight: 600 }, children: a }),
              /* @__PURE__ */ e("div", { className: "fds-muted fds-small", children: x ? `${x} artifact${x === 1 ? "" : "s"}` : "not started" })
            ] }, a);
          }) }),
          /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { marginTop: 8 }, children: S?.started ? `aidlc-state.md: ${S.stages.checked}/${S.stages.total} stages checked` : "aidlc-docs/ appears once Inception starts writing requirements." }),
          S?.started && (l.questions?.open ?? 0) === 0 && /* @__PURE__ */ e("div", { className: "fds-muted fds-small", style: { marginTop: 6 }, children: `Stage approvals ("Request Changes" / "Approve & Continue") are asked in the build session's chat.` }),
          (l.audit ?? []).length > 0 && /* @__PURE__ */ t("details", { style: { marginTop: 10 }, children: [
            /* @__PURE__ */ t("summary", { className: "fds-small", style: { cursor: "pointer" }, children: [
              "Latest in audit.md: ",
              /* @__PURE__ */ e("strong", { children: l.audit[0].title })
            ] }),
            /* @__PURE__ */ e("div", { className: "fds-history", style: { marginTop: 6 }, children: l.audit.map((a, x) => /* @__PURE__ */ t("div", { className: "fds-hrow", children: [
              /* @__PURE__ */ e("span", { className: "fds-muted", children: a.ts ?? "—" }),
              /* @__PURE__ */ t("span", { children: [
                /* @__PURE__ */ e("strong", { children: a.title }),
                a.lines[0] ? /* @__PURE__ */ t("span", { className: "fds-muted", children: [
                  " · ",
                  a.lines[0]
                ] }) : null
              ] })
            ] }, `${a.title}-${x}`)) })
          ] })
        ] }),
        /* @__PURE__ */ t("section", { className: "fds-card", children: [
          /* @__PURE__ */ t("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "Delivery steps" }),
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: "Each opens a chat in this folder with the prompt staged" })
          ] }),
          /* @__PURE__ */ t("div", { className: "fds-steps", children: [
            z.length === 0 && /* @__PURE__ */ e("p", { className: "fds-muted", children: "No delivery commands found in .kiro/skills/." }),
            B.map((a, x) => _(a, String(x + 1)))
          ] }),
          O.length > 0 && /* @__PURE__ */ t("details", { style: { marginTop: 8 }, children: [
            /* @__PURE__ */ t("summary", { className: "fds-muted fds-small", style: { cursor: "pointer" }, children: [
              O.length,
              " more skills from the active programs"
            ] }),
            /* @__PURE__ */ e("div", { className: "fds-steps", children: O.map((a) => _(a, "·")) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { className: "fds-stack", children: [
        /* @__PURE__ */ t("section", { className: "fds-card", children: [
          /* @__PURE__ */ t("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-h", children: "Exit criteria" }),
            /* @__PURE__ */ t("span", { className: "fds-small fds-muted", children: [
              K,
              "/",
              F.length,
              " checkable met"
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-bar", "aria-hidden": !0, children: /* @__PURE__ */ e("span", { style: { width: `${F.length ? K / F.length * 100 : 0}%` } }) }),
          /* @__PURE__ */ e("div", { style: { marginTop: 8 }, children: M.map((a) => /* @__PURE__ */ t("div", { className: "fds-crit", children: [
            /* @__PURE__ */ e("span", { "aria-label": a.status, title: a.status, children: a.status === "met" ? "✅" : a.status === "open" ? "⬜" : "🔸" }),
            /* @__PURE__ */ t("div", { children: [
              /* @__PURE__ */ e("div", { children: a.description || a.id }),
              /* @__PURE__ */ t("div", { className: "fds-muted fds-small", children: [
                a.program,
                " · ",
                a.check,
                a.target ? /* @__PURE__ */ t("span", { className: "fds-mono", children: [
                  " ",
                  a.target
                ] }) : null
              ] })
            ] })
          ] }, `${a.program}:${a.id}`)) })
        ] }),
        /* @__PURE__ */ t("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "Decision log" }),
          /* @__PURE__ */ e("div", { className: "fds-history", children: (l.history ?? []).slice().reverse().map((a, x) => /* @__PURE__ */ t("div", { className: "fds-hrow", children: [
            /* @__PURE__ */ e("span", { className: "fds-muted", children: ke(a.ts) }),
            /* @__PURE__ */ e("span", { children: $e(a) })
          ] }, `${a.ts}-${x}`)) })
        ] }),
        (l.sessions ?? []).length > 0 && /* @__PURE__ */ t("section", { className: "fds-card", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", children: "Sessions" }),
          (l.sessions ?? []).map((a) => /* @__PURE__ */ t("div", { className: "fds-between", style: { padding: "4px 0" }, children: [
            /* @__PURE__ */ e("span", { children: a.title || a.slotKey }),
            /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => c({ slotKey: a.slotKey }), children: "Open" })
          ] }, a.slotKey))
        ] }),
        l.readme && /* @__PURE__ */ t("details", { className: "fds-card", children: [
          /* @__PURE__ */ e("summary", { style: { cursor: "pointer" }, children: "Engagement README" }),
          /* @__PURE__ */ e("pre", { className: "fds-pre", style: { marginTop: 8 }, children: l.readme })
        ] })
      ] })
    ] })
  ] });
}
function Ae(s) {
  if (!s) return "no activity yet";
  const n = Math.max(0, (Date.now() - new Date(s).getTime()) / 1e3);
  return n < 90 ? "just now" : n < 5400 ? `${Math.round(n / 60)} min ago` : n < 129600 ? `${Math.round(n / 3600)} h ago` : `${Math.round(n / 86400)} d ago`;
}
function Se({ items: s, onOpen: n, onNew: i }) {
  return s.length === 0 ? /* @__PURE__ */ e(
    oe,
    {
      icon: /* @__PURE__ */ e("span", { style: { fontSize: 32 }, "aria-hidden": !0, children: "🧭" }),
      title: "No engagements yet",
      subtitle: "Pick any project folder, describe the customer in one sentence, and FDE Studio renders a governed FDE harness into it.",
      action: /* @__PURE__ */ e(C, { primary: !0, onClick: i, children: "New engagement" })
    }
  ) : /* @__PURE__ */ e("div", { className: "fds-grid", children: s.map((r) => {
    const l = r.criteria, w = l && l.total ? Math.round(l.met / l.total * 100) : 0;
    return /* @__PURE__ */ t(
      "div",
      {
        className: "fds-card clickable fds-stack",
        role: "button",
        tabIndex: 0,
        onClick: () => n(r.id),
        onKeyDown: (v) => {
          (v.key === "Enter" || v.key === " ") && (v.preventDefault(), n(r.id));
        },
        "aria-label": `Open engagement ${r.customer ?? r.folderName}`,
        children: [
          /* @__PURE__ */ t("div", { className: "fds-between", children: [
            /* @__PURE__ */ e("h3", { className: "fds-title", children: r.customer ?? r.folderName }),
            r.missing ? /* @__PURE__ */ e("span", { className: "fds-rule", children: "folder missing" }) : r.openQuestions ? /* @__PURE__ */ t("span", { className: "fds-badge", title: "AI-DLC is waiting for answers", children: [
              r.openQuestions,
              " open question",
              r.openQuestions === 1 ? "" : "s"
            ] }) : /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: Ae(r.lastActivity) })
          ] }),
          /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", title: r.dir, style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: r.dir }),
          !r.missing && /* @__PURE__ */ t(ae, { children: [
            /* @__PURE__ */ t("div", { className: "fds-chips", children: [
              r.industry && /* @__PURE__ */ e("span", { className: "fds-rule", children: Q[r.industry] ?? r.industry }),
              r.regulated && /* @__PURE__ */ e("span", { className: "fds-rule", children: "regulated" }),
              /* @__PURE__ */ t("span", { className: "fds-rule", children: [
                r.programs?.length ?? 0,
                " programs"
              ] }),
              (r.lenses ?? []).map((v) => /* @__PURE__ */ e("span", { className: "fds-rule hit", children: v }, v))
            ] }),
            /* @__PURE__ */ t("div", { className: "fds-stack", style: { gap: 4 }, children: [
              /* @__PURE__ */ t("div", { className: "fds-between fds-small", children: [
                /* @__PURE__ */ t("span", { children: [
                  "AI-DLC: ",
                  /* @__PURE__ */ e("strong", { style: { textTransform: "capitalize" }, children: r.aidlc?.currentStage ?? r.aidlc?.activePhase ?? "not started" })
                ] }),
                /* @__PURE__ */ t("span", { className: "fds-muted", children: [
                  "exit criteria ",
                  l?.met ?? 0,
                  "/",
                  l?.total ?? 0
                ] })
              ] }),
              /* @__PURE__ */ e("div", { className: "fds-bar", "aria-hidden": !0, children: /* @__PURE__ */ e("span", { style: { width: `${w}%` } }) })
            ] })
          ] })
        ]
      },
      r.id
    );
  }) });
}
function Ee({ client: s, value: n, onChange: i }) {
  const [r, l] = g(null), [w, v] = g(null), [h, N] = g(n), b = q(
    async (f) => {
      v(null);
      try {
        l(await s.folders(f));
      } catch (m) {
        v(P(m));
      }
    },
    [s]
  );
  return I(() => {
    b(void 0);
  }, [b]), I(() => N(n), [n]), /* @__PURE__ */ t("div", { className: "fds-stack", children: [
    /* @__PURE__ */ t("div", { className: "fds-row", style: { flexWrap: "nowrap" }, children: [
      /* @__PURE__ */ e(
        G,
        {
          "aria-label": "Project folder path",
          placeholder: "/Users/you/Projects/my-repo",
          value: h,
          onChange: (f) => N(f.target.value),
          onKeyDown: (f) => {
            f.key === "Enter" && i(h.trim());
          },
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e(C, { onClick: () => i(h.trim()), disabled: !h.trim(), children: "Use path" })
    ] }),
    r && /* @__PURE__ */ t("div", { className: "fds-stack", style: { gap: 6 }, children: [
      /* @__PURE__ */ t("div", { className: "fds-between fds-small", children: [
        /* @__PURE__ */ e("span", { className: "fds-mono fds-muted", title: r.dir, children: r.dir }),
        r.parent && /* @__PURE__ */ e("button", { className: "fds-link fds-small", onClick: () => void b(r.parent ?? void 0), children: "↑ Up" })
      ] }),
      /* @__PURE__ */ t("div", { className: "fds-folders", role: "list", "aria-label": "Folders", children: [
        r.folders.length === 0 && /* @__PURE__ */ e("div", { className: "fds-folder fds-muted", children: "No sub-folders" }),
        r.folders.map((f) => /* @__PURE__ */ t("div", { role: "listitem", className: "fds-row", style: { gap: 0, flexWrap: "nowrap" }, children: [
          /* @__PURE__ */ t(
            "button",
            {
              className: "fds-folder",
              "aria-pressed": n === f.path,
              onClick: () => i(f.path),
              onDoubleClick: () => void b(f.path),
              title: "Click to select, double-click to open",
              children: [
                /* @__PURE__ */ e("span", { "aria-hidden": !0, children: "📁" }),
                /* @__PURE__ */ e("span", { style: { flex: 1 }, children: f.name }),
                f.git && /* @__PURE__ */ e("span", { className: "fds-rule", children: "git" }),
                f.engagement && /* @__PURE__ */ e("span", { className: "fds-rule hit", children: "FDE" })
              ]
            }
          ),
          /* @__PURE__ */ e("button", { className: "fds-folder", style: { width: "auto" }, "aria-label": `Open ${f.name}`, onClick: () => void b(f.path), children: "›" })
        ] }, f.path))
      ] })
    ] }),
    w && /* @__PURE__ */ e("div", { className: "fds-banner err", children: w })
  ] });
}
function X(s) {
  return String(s.id ?? s.lensId ?? JSON.stringify(s));
}
function De({ resolution: s, compact: n = !1 }) {
  return /* @__PURE__ */ t("div", { className: "fds-stack", children: [
    /* @__PURE__ */ t("div", { className: "fds-row", children: [
      /* @__PURE__ */ t("strong", { children: [
        s.active.length,
        " programs active"
      ] }),
      s.lenses.map((i) => /* @__PURE__ */ t("span", { className: "fds-chip", "aria-pressed": "true", role: "note", children: [
        "Lens: ",
        X(i).replace(/-lens$/, "")
      ] }, X(i))),
      s.lenses.length === 0 && /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: "No industry lens" })
    ] }),
    /* @__PURE__ */ e("div", { role: "list", "aria-label": "Active programs", children: s.active.map((i) => /* @__PURE__ */ t("div", { className: "fds-prog", role: "listitem", children: [
      /* @__PURE__ */ e("span", { className: "fds-score", title: "Activation weight", children: i.score }),
      /* @__PURE__ */ t("div", { style: { minWidth: 0 }, children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ e("strong", { children: i.name }),
          " ",
          /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: i.id })
        ] }),
        !n && /* @__PURE__ */ e("div", { className: "fds-chips", style: { marginTop: 4 }, children: i.trace.filter((r) => r.matched).map((r) => /* @__PURE__ */ t("span", { className: "fds-rule hit", title: `weight ${r.weight}`, children: [
          "✓ ",
          r.when
        ] }, r.when)) }),
        /* @__PURE__ */ t("div", { className: "fds-muted fds-small", style: { marginTop: 2 }, children: [
          i.skills,
          " skills · ",
          i.steering,
          " steering · ",
          i.exitCriteria.length,
          " exit criteria"
        ] })
      ] })
    ] }, i.id)) }),
    s.inactive.length > 0 && /* @__PURE__ */ t("details", { children: [
      /* @__PURE__ */ t("summary", { className: "fds-muted fds-small", style: { cursor: "pointer" }, children: [
        s.inactive.length,
        " program",
        s.inactive.length === 1 ? "" : "s",
        " stay dark"
      ] }),
      s.inactive.map((i) => /* @__PURE__ */ t("div", { className: "fds-prog", children: [
        /* @__PURE__ */ e("span", { className: "fds-score off", children: "–" }),
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { children: [
            /* @__PURE__ */ e("strong", { children: i.name }),
            " ",
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: i.id })
          ] }),
          /* @__PURE__ */ e("div", { className: "fds-chips", style: { marginTop: 4 }, children: i.rules.map((r) => /* @__PURE__ */ t("span", { className: "fds-rule", title: `weight ${r.weight}, not matched`, children: [
            "✗ ",
            r.when
          ] }, r.when)) })
        ] })
      ] }, i.id))
    ] })
  ] });
}
const Te = {
  kiro: "Kiro / Kiro Crew",
  claude: "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  copilot: "GitHub Copilot"
};
function Ie(s, n) {
  return s.length === n.length && s.every((i) => n.includes(i));
}
function Pe({
  client: s,
  catalog: n,
  onCreated: i,
  onCancel: r,
  onOpenExisting: l
}) {
  const [w, v] = g(""), [h, N] = g(null), [b, f] = g(null), [m, c] = g(Ne), [u, o] = g(["kiro"]), [y, k] = g(null), [$, L] = g(null), [j, z] = g(!1), [B, O] = g(null), [_, M] = g(!1), S = re(0);
  I(() => {
    N(null), f(null), M(!1), w && s.preflight(w).then((d) => {
      N(d), c((p) => p.customer ? p : { ...p, customer: Z(d.folderName) });
    }).catch((d) => f(P(d)));
  }, [s, w]), I(() => {
    const d = ++S.current;
    if (!m.customer || m.goals.length === 0) {
      k(null), L(m.goals.length === 0 ? "Pick at least one goal" : null);
      return;
    }
    const p = setTimeout(() => {
      s.preview(m).then((E) => {
        S.current === d && (k(E.resolution), L(null));
      }).catch((E) => {
        S.current === d && (k(null), L(P(E)));
      });
    }, 250);
    return () => clearTimeout(p);
  }, [s, m]);
  const F = W(() => U.find((d) => Ie(d.goals, m.goals))?.id ?? null, [m.goals]), K = W(() => new Set(n.lenses.map((d) => d.industry)), [n]), a = (d, p) => c((E) => ({ ...E, [d]: p })), x = (d) => c((p) => ({ ...p, goals: p.goals.includes(d) ? p.goals.filter((E) => E !== d) : [...p.goals, d] })), A = (d) => o((p) => p.includes(d) ? p.length > 1 ? p.filter((E) => E !== d) : p : [...p, d]), D = !!w && !!h && !!y && !j && u.length > 0;
  async function R(d) {
    z(!0), O(null);
    try {
      const p = await s.create(w, m, u, d);
      i(p.engagement.id);
    } catch (p) {
      ee(p) === "engagement_exists" ? M(!0) : O(P(p));
    } finally {
      z(!1);
    }
  }
  return /* @__PURE__ */ t("div", { className: "fds-split", children: [
    /* @__PURE__ */ t("div", { className: "fds-stack", children: [
      /* @__PURE__ */ t("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step1", children: [
        /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step1", children: "1 · Project folder" }),
        /* @__PURE__ */ e(Ee, { client: s, value: w, onChange: v }),
        b && /* @__PURE__ */ e("div", { className: "fds-banner err", children: b }),
        h && /* @__PURE__ */ t("div", { className: "fds-chips", "aria-label": "Folder check", children: [
          /* @__PURE__ */ e("span", { className: "fds-rule", children: h.folderName }),
          /* @__PURE__ */ e("span", { className: `fds-rule ${h.git ? "hit" : ""}`, children: h.git ? "git repo" : "no git" }),
          h.empty && /* @__PURE__ */ e("span", { className: "fds-rule", children: "empty" }),
          h.kiroDir && /* @__PURE__ */ e("span", { className: "fds-rule", children: "has .kiro/" }),
          h.aidlcDocs && /* @__PURE__ */ e("span", { className: "fds-rule", children: "has aidlc-docs/" }),
          h.readme === "project" && /* @__PURE__ */ e("span", { className: "fds-rule", children: "README kept → kit writes FDE-README.md" })
        ] }),
        h?.existingEngagement && /* @__PURE__ */ t("div", { className: "fds-banner warn fds-between", children: [
          /* @__PURE__ */ e("span", { children: "This folder already holds an FDE engagement." }),
          h.registeredId ? /* @__PURE__ */ e(C, { onClick: () => l(h.registeredId), children: "Open it" }) : /* @__PURE__ */ e(
            C,
            {
              onClick: async () => {
                try {
                  const d = await s.importDir(w);
                  l(d.engagement.id);
                } catch (d) {
                  f(P(d));
                }
              },
              children: "Import it"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ t("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step2", children: [
        /* @__PURE__ */ t("div", { className: "fds-between", children: [
          /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step2", style: { margin: 0 }, children: "2 · Intention" }),
          /* @__PURE__ */ t("label", { className: "fds-row fds-small fds-muted", style: { gap: 6 }, children: [
            "Start from",
            /* @__PURE__ */ t(
              "select",
              {
                className: "fds-select",
                style: { width: "auto" },
                value: "",
                onChange: (d) => {
                  const p = J.find((E) => E.label === d.target.value);
                  p && c({ ...p.draft, customer: m.customer || p.draft.customer });
                },
                children: [
                  /* @__PURE__ */ e("option", { value: "", children: "a workshop example…" }),
                  J.map((d) => /* @__PURE__ */ e("option", { children: d.label }, d.label))
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ t("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-notes", children: "What does the customer need? (one or two sentences)" }),
          /* @__PURE__ */ e(
            "textarea",
            {
              id: "fds-notes",
              className: "fds-textarea",
              placeholder: "A multi-agent system where a supervisor agent coordinates specialist agents on Amazon Bedrock AgentCore to …",
              value: m.notes,
              onChange: (d) => a("notes", d.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ t("div", { className: "fds-row", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ t("div", { className: "fds-field", style: { flex: "1 1 200px" }, children: [
            /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-customer", children: "Customer id (kebab-case)" }),
            /* @__PURE__ */ e(G, { id: "fds-customer", value: m.customer, onChange: (d) => a("customer", Z(d.target.value)), placeholder: "any-bank" })
          ] }),
          /* @__PURE__ */ t("div", { className: "fds-field", style: { flex: "1 1 200px" }, children: [
            /* @__PURE__ */ e("label", { className: "fds-label", htmlFor: "fds-industry", children: "Industry" }),
            /* @__PURE__ */ e(
              "select",
              {
                id: "fds-industry",
                className: "fds-select",
                value: m.industry,
                onChange: (d) => {
                  const p = d.target.value;
                  c((E) => ({ ...E, industry: p, regulated: we.has(p) }));
                },
                children: n.industries.map((d) => /* @__PURE__ */ t("option", { value: d, children: [
                  Q[d] ?? d,
                  K.has(d) ? "  · lens" : ""
                ] }, d))
              }
            )
          ] }),
          /* @__PURE__ */ t("div", { className: "fds-field", children: [
            /* @__PURE__ */ e("span", { className: "fds-label", id: "fds-reg", children: "Regulated" }),
            /* @__PURE__ */ e(ce, { checked: m.regulated, onChange: (d) => a("regulated", d), label: "Regulated", describedBy: "fds-reg" })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("span", { className: "fds-label", children: "Delivery tier" }),
          /* @__PURE__ */ t("div", { className: "fds-row", children: [
            /* @__PURE__ */ e("div", { className: "fds-seg", role: "group", "aria-label": "Delivery tier", children: U.map((d) => /* @__PURE__ */ e("button", { "aria-pressed": F === d.id, onClick: () => a("goals", [...d.goals]), title: d.hint, children: d.label }, d.id)) }),
            /* @__PURE__ */ e("span", { className: "fds-muted fds-small", children: U.find((d) => d.id === F)?.hint ?? "Custom goal set" })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { className: "fds-field", children: [
          /* @__PURE__ */ e("span", { className: "fds-label", children: "Goals" }),
          /* @__PURE__ */ e("div", { className: "fds-chips", role: "group", "aria-label": "Goals", children: n.goals.map((d) => /* @__PURE__ */ e("button", { className: "fds-chip", "aria-pressed": m.goals.includes(d), onClick: () => x(d), children: ne[d] ?? d }, d)) })
        ] }),
        /* @__PURE__ */ t("div", { className: "fds-row", children: [
          /* @__PURE__ */ t("div", { className: "fds-field", style: { flex: "1 1 220px" }, children: [
            /* @__PURE__ */ t("label", { className: "fds-label", htmlFor: "fds-aim", children: [
              "AI maturity (AIM tier): ",
              m.aimTier
            ] }),
            /* @__PURE__ */ e("input", { id: "fds-aim", type: "range", min: 1, max: 5, step: 1, value: m.aimTier, onChange: (d) => a("aimTier", Number(d.target.value)) })
          ] }),
          /* @__PURE__ */ t("div", { className: "fds-field", style: { flex: "1 1 260px" }, children: [
            /* @__PURE__ */ e("span", { className: "fds-label", children: "Render for" }),
            /* @__PURE__ */ e("div", { className: "fds-chips", role: "group", "aria-label": "Render targets", children: n.targets.map((d) => /* @__PURE__ */ e("button", { className: "fds-chip", "aria-pressed": u.includes(d), onClick: () => A(d), children: Te[d] ?? d }, d)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t("div", { className: "fds-stack", style: { position: "sticky", top: 0 }, children: [
      /* @__PURE__ */ t("section", { className: "fds-card fds-stack", "aria-labelledby": "fds-step3", "aria-live": "polite", children: [
        /* @__PURE__ */ e("h3", { className: "fds-h", id: "fds-step3", children: "3 · What the kit will activate" }),
        !m.customer && /* @__PURE__ */ e("p", { className: "fds-muted fds-small", children: "Pick a folder or enter a customer id to see the resolution." }),
        $ && /* @__PURE__ */ e("div", { className: "fds-banner err", children: $ }),
        y && /* @__PURE__ */ e(De, { resolution: y })
      ] }),
      /* @__PURE__ */ t("section", { className: "fds-card fds-stack", children: [
        B && /* @__PURE__ */ e("div", { className: "fds-banner err", children: B }),
        _ && /* @__PURE__ */ t("div", { className: "fds-banner warn fds-stack", children: [
          /* @__PURE__ */ t("span", { children: [
            "This folder already has an engagement. Re-rendering replaces its intention with this one; files you edited by hand go to",
            /* @__PURE__ */ e("span", { className: "fds-mono", children: " .fde-conflict/" }),
            " instead of being overwritten."
          ] }),
          /* @__PURE__ */ t("div", { className: "fds-row", children: [
            /* @__PURE__ */ e(C, { danger: !0, onClick: () => void R(!0), busy: j, children: "Re-render with this intention" }),
            /* @__PURE__ */ e(C, { onClick: () => M(!1), children: "Keep the existing one" })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { className: "fds-between", children: [
          /* @__PURE__ */ e(C, { onClick: r, children: "Cancel" }),
          /* @__PURE__ */ e(C, { primary: !0, disabled: !D, busy: j, onClick: () => void R(!1), children: "Render harness into folder" })
        ] }),
        /* @__PURE__ */ t("p", { className: "fds-muted fds-small", style: { margin: 0 }, children: [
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
const Re = `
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
.fds-attn { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent) inset; }
.fds-qfile { border-top:1px solid var(--border); padding-top:10px; }
.fds-qfile > summary { list-style:none; }
.fds-qfile > summary::-webkit-details-marker { display:none; }
.fds-q { border:1px solid var(--border); border-radius:var(--radius-md, 8px); padding:10px 12px; margin:0; }
.fds-q-title { font-weight:600; color:var(--text-strong, var(--text)); padding:0 4px; }
.fds-opt { display:flex; gap:8px; align-items:flex-start; font-size:13px; padding:4px 6px; border-radius:6px; cursor:pointer; }
.fds-opt:hover { background:var(--bg-hover); }
.fds-opt input { margin-top:3px; accent-color:var(--accent); }
.fds-badge { display:inline-flex; align-items:center; gap:4px; border-radius:999px; padding:2px 8px; font-size:11px; font-weight:700; background:var(--accent); color:var(--accent-fg, #111); }
.fds-link { background:none; border:0; color:var(--accent); cursor:pointer; padding:0; font:inherit; }
.fds-link:focus-visible { outline:2px solid var(--accent); }
@media (prefers-reduced-motion: reduce) { .fds-card.clickable { transition:none; } }
`;
function Le() {
  if (typeof document > "u") return;
  const s = "fde-studio-styles";
  if (document.getElementById(s)) return;
  const n = document.createElement("style");
  n.id = s, n.textContent = Re, document.head.appendChild(n);
}
Le();
function Fe() {
  if (typeof window > "u") return { kind: "list" };
  const s = new URLSearchParams(window.location.search), n = s.get("engagement");
  return n && /^[A-Za-z0-9-]{1,64}$/.test(n) ? { kind: "detail", id: n } : s.get("view") === "new" ? { kind: "new" } : { kind: "list" };
}
function je(s) {
  if (typeof window > "u") return;
  const n = new URL(window.location.href);
  n.searchParams.delete("engagement"), n.searchParams.delete("view"), s.kind === "detail" && n.searchParams.set("engagement", s.id), s.kind === "new" && n.searchParams.set("view", "new"), window.history.replaceState(window.history.state, "", n);
}
function _e() {
  const s = le(), n = W(() => pe(s), [s]), [i, r] = g(Fe), [l, w] = g(null), [v, h] = g(null), [N, b] = g(null), f = q((o) => {
    r(o), je(o);
  }, []), m = q(async () => {
    try {
      const [o, y] = await Promise.all([n.catalog(), n.list()]);
      w(o), h(y.engagements), b(null);
    } catch (o) {
      b(P(o));
    }
  }, [n]);
  I(() => {
    m();
  }, [m]), I(() => {
    i.kind === "list" && m();
  }, [i, m]);
  const c = de();
  I(() => {
    const o = (v ?? []).reduce((y, k) => y + (k.openQuestions ?? 0), 0);
    c(o);
  }, [v, c]), I(() => {
    const o = setInterval(() => void n.list().then((y) => h(y.engagements)).catch(() => {
    }), 3e4);
    return () => clearInterval(o);
  }, [n]);
  const u = l ? `FDE Delivery Kit ${l.kit.version} · ${l.programs.length} programs · ${l.lenses.length} industry lenses · AI-DLC built in` : "Turn one sentence into a governed FDE harness, in any project";
  return /* @__PURE__ */ t("div", { className: "fds", children: [
    /* @__PURE__ */ e(
      fe,
      {
        title: "FDE Studio",
        subtitle: u,
        actions: i.kind === "list" ? /* @__PURE__ */ e(C, { primary: !0, onClick: () => f({ kind: "new" }), disabled: !l, children: "New engagement" }) : void 0
      }
    ),
    /* @__PURE__ */ t("div", { className: "fds-body", children: [
      N && /* @__PURE__ */ t("div", { className: "fds-banner err fds-between", role: "alert", children: [
        /* @__PURE__ */ t("span", { children: [
          "FDE Studio's backend did not answer: ",
          N
        ] }),
        /* @__PURE__ */ e(C, { onClick: () => void m(), children: "Retry" })
      ] }),
      i.kind === "list" && v && /* @__PURE__ */ e(Se, { items: v, onOpen: (o) => f({ kind: "detail", id: o }), onNew: () => f({ kind: "new" }) }),
      i.kind === "list" && !v && !N && /* @__PURE__ */ e("p", { className: "fds-muted", children: "Loading…" }),
      i.kind === "new" && l && /* @__PURE__ */ e(
        Pe,
        {
          client: n,
          catalog: l,
          onCreated: (o) => f({ kind: "detail", id: o }),
          onOpenExisting: (o) => f({ kind: "detail", id: o }),
          onCancel: () => f({ kind: "list" })
        }
      ),
      i.kind === "detail" && /* @__PURE__ */ e(Ce, { client: n, id: i.id, onBack: () => f({ kind: "list" }), onForgotten: () => f({ kind: "list" }) })
    ] })
  ] });
}
export {
  _e as default
};
