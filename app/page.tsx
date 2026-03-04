"use client";

import { useState, useEffect, useRef } from "react";
import InterruptModal from "@/components/InterruptModal";
import RewardToast from "@/components/RewardToast";
import TestimonialModal, { type TestimonialData } from "@/components/TestimonialModal";
import TriageDrawer, { type ParsedJob } from "@/components/TriageDrawer";

// ── Types ─────────────────────────────────────────────────────────────────────

type Column = "To Apply" | "Applied" | "Next Round" | "Rejected";

interface Job {
  id: string;
  company: string;
  title: string;
  column: Column;
  createdAt: number;
}

// ── Static data ───────────────────────────────────────────────────────────────

const COLUMNS: { id: Column; dot: string }[] = [
  { id: "To Apply",   dot: "#9CA3AF" },
  { id: "Applied",    dot: "#F59E0B" },
  { id: "Next Round", dot: "#10B981" },
  { id: "Rejected",   dot: "#EF4444" },
];

const SEED_JOBS: Omit<Job, "createdAt">[] = [
  { id: "1",  company: "RACV",                  title: "AI Transformation",              column: "To Apply"   },
  { id: "2",  company: "E1 Consulting",          title: "Senior Product Designer",        column: "To Apply"   },
  { id: "3",  company: "MYOB",                   title: "Senior Conversational Designer", column: "To Apply"   },
  { id: "4",  company: "Karbon",                 title: "Senior Product Designer",        column: "To Apply"   },
  { id: "5",  company: "UpGuard",                title: "Senior Experience Designer",     column: "To Apply"   },
  { id: "6",  company: "Atticus",                title: "Senior Product Designer",        column: "Applied"    },
  { id: "7",  company: "AIA",                    title: "UX/UI Designer",                 column: "Applied"    },
  { id: "8",  company: "Suncorp",                title: "AI Experience Specialist",       column: "Applied"    },
  { id: "9",  company: "FYNDR Group",            title: "UX/UI Designer",                 column: "Applied"    },
  { id: "10", company: "Thinkmill",              title: "Senior Product Designer",        column: "Applied"    },
  { id: "11", company: "Sitemate",               title: "Product Designer / Owner",       column: "Next Round" },
  { id: "12", company: "REA Financial Services", title: "Product Designer",               column: "Next Round" },
];

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// ── Testimonials ──────────────────────────────────────────────────────────────

const TESTIMONIALS: TestimonialData[] = [
  {
    quote: "She excels at translating ambiguous user feedback into an elegant visualized plan.",
    name: "Josh Resnick",
    role: "CTO, SecurityHQ",
  },
  {
    quote: "She asks provocative, thoughtful questions that push projects in richer, more meaningful directions.",
    name: "Matt Cross Smith",
    role: "Product Director, Modulous",
  },
  {
    quote: "Her ability to efficiently investigate complex problems and translate them into clear and beautiful user experiences is unmatched.",
    name: "Nick Black",
    role: "Senior Product Designer, Modulous",
  },
  {
    quote: "She is a dedicated, passionate designer who cares deeply about her work and the impact it has on users and society at large.",
    name: "Coraline Faurie",
    role: "CPTO, Modulous",
  },
];

let lastTestimonialIdx: number | null = null;

function pickTestimonial(): TestimonialData {
  let idx: number;
  do {
    idx = Math.floor(Math.random() * TESTIMONIALS.length);
  } while (TESTIMONIALS.length > 1 && idx === lastTestimonialIdx);
  lastTestimonialIdx = idx;
  return TESTIMONIALS[idx];
}

// ── Theme tokens ──────────────────────────────────────────────────────────────

const LIGHT = {
  pageBg:       "#FFFFFF",
  columnBg:     "#F7F7F5",
  cardBg:       "#FFFFFF",
  cardBorder:   "#E5E5E3",
  cardShadow:   "0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)",
  text:         "#1C1C1E",
  textMuted:    "#9CA3AF",
  colHeader:    "#AEADA8",
  divider:      "#EDECE9",
  addBtn:       "#C4C4C2",
  toggleBg:     "#F0F0EE",
  toggleBorder: "#E5E5E3",
  toggleIcon:   "#9CA3AF",
  menuBg:       "#FFFFFF",
  menuShadow:   "0 4px 20px rgba(0,0,0,0.10)",
  inputBorder:  "#E5E5E3",
  healthText:   "#6B7280",
};

const DARK = {
  pageBg:       "#080A0F",
  columnBg:     "#0F1117",
  cardBg:       "#161B27",
  cardBorder:   "rgba(255,255,255,0.06)",
  cardShadow:   "0 1px 4px rgba(0,0,0,0.5)",
  text:         "#F9FAFB",
  textMuted:    "#6B7280",
  colHeader:    "#6B7280",
  divider:      "rgba(255,255,255,0.06)",
  addBtn:       "#2D3748",
  toggleBg:     "#0F1117",
  toggleBorder: "rgba(255,255,255,0.08)",
  toggleIcon:   "#6B7280",
  menuBg:       "#1A2030",
  menuShadow:   "0 4px 20px rgba(0,0,0,0.5)",
  inputBorder:  "rgba(255,255,255,0.08)",
  healthText:   "#4B5563",
};

// ── Reward messages ───────────────────────────────────────────────────────────

const APPLIED_MSGS = [
  "Another shot taken. Compounding.",
  "Volume is a strategy.",
  "The work is invisible until it isn't.",
  "Applied. That's the whole game.",
  "One more data point.",
];

const NEXT_ROUND_MSGS = [
  "They saw something. Now show them more.",
  "Interview unlocked. You earned this.",
  "Someone read your name and thought: yes.",
  "You're in the room.",
];

type RejectionMode = "api" | "breathing" | "silent";

function pickMessage(
  pool: string[],
  lastRef: React.MutableRefObject<string | null>
): string {
  const available = pool.length > 1 ? pool.filter((m) => m !== lastRef.current) : pool;
  const chosen = available[Math.floor(Math.random() * available.length)];
  lastRef.current = chosen;
  return chosen;
}

function pickRejectionMode(
  lastRef: React.MutableRefObject<RejectionMode | null>
): RejectionMode {
  const last = lastRef.current;
  const w = {
    api:       last === "api"       ? 0 : 70,
    breathing: last === "breathing" ? 0 : 20,
    silent:    last === "silent"    ? 0 : 10,
  };
  const total = w.api + w.breathing + w.silent;
  const r = Math.random() * total;
  const mode: RejectionMode =
    r < w.api ? "api" : r < w.api + w.breathing ? "breathing" : "silent";
  lastRef.current = mode;
  return mode;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [dark, setDark] = useState(false);
  const [jobs, setJobs] = useState<Job[]>(() =>
    SEED_JOBS.map((j) => ({ ...j, createdAt: Date.now() }))
  );

  // Drag
  const [dragId,   setDragId]   = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<Column | null>(null);

  // Add-card form
  const [addingTo,   setAddingTo]   = useState<Column | null>(null);
  const [newCompany, setNewCompany] = useState("");
  const [newTitle,   setNewTitle]   = useState("");

  // Context menu
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Overlays
  const [interrupt, setInterrupt] = useState<{
    mode: RejectionMode;
    content: string;
    loading: boolean;
    company?: string;
    jobId?: string;
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; accent: string } | null>(null);
  const [testimonialModal, setTestimonialModal] = useState<TestimonialData | null>(null);

  // Triage
  const [triageOpen,  setTriageOpen]  = useState(false);
  const [triageQueue, setTriageQueue] = useState<ParsedJob[]>([]);

  // Testimonial session cap
  const [hasRejected,                  setHasRejected]                  = useState(false);
  const [postRejectionTestimonialUsed, setPostRejectionTestimonialUsed] = useState(false);

  // Dedup refs
  const lastAppliedMsg    = useRef<string | null>(null);
  const lastNextRoundMsg  = useRef<string | null>(null);
  const lastRejectionMode = useRef<RejectionMode | null>(null);

  // ── CBT state ──────────────────────────────────────────────────────────────
  const [notes,                   setNotes]                   = useState<Record<string, string>>({});
  const [strengthsCardDismissed,  setStrengthsCardDismissed]  = useState(false);
  const [strengthsInput,          setStrengthsInput]          = useState("");
  const [strengthsSaved,          setStrengthsSaved]          = useState<string | null>(null);
  const [rejectionCount,          setRejectionCount]          = useState(0);
  const [hoveredNoteId,           setHoveredNoteId]           = useState<string | null>(null);

  const T = dark ? DARK : LIGHT;

  // ── Theme persistence ─────────────────────────────────────────────────────
  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") setDark(true);
  }, []);

  function toggleTheme() {
    setDark((d) => {
      const next = !d;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  }

  // ── Close menus on outside click ──────────────────────────────────────────
  useEffect(() => {
    const close = () => setOpenMenu(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  // ── Note callback ─────────────────────────────────────────────────────────
  function handleNote(jobId: string, note: string) {
    setNotes((prev) => ({ ...prev, [jobId]: note }));
  }

  // ── Triage: add parsed job to To Apply column ──────────────────────────────
  function handleAddFromTriage(job: ParsedJob) {
    setJobs((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        company: job.company,
        title: job.title,
        column: "To Apply" as Column,
        createdAt: Date.now(),
      },
    ]);
  }

  // ── Move a card ───────────────────────────────────────────────────────────
  async function moveCard(jobId: string, to: Column) {
    const job = jobs.find((j) => j.id === jobId);
    if (!job || job.column === to) return;

    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, column: to } : j)));
    setOpenMenu(null);

    // Helper: try to show a testimonial (20% chance, session cap post-rejection)
    function tryTestimonial() {
      if (hasRejected && postRejectionTestimonialUsed) return;
      if (Math.random() >= 0.2) return;
      setTestimonialModal(pickTestimonial());
      if (hasRejected) setPostRejectionTestimonialUsed(true);
    }

    if (to === "Applied") {
      setToast({ message: pickMessage(APPLIED_MSGS, lastAppliedMsg), accent: "#60A5FA" });
      tryTestimonial();
    } else if (to === "Next Round") {
      setToast({ message: pickMessage(NEXT_ROUND_MSGS, lastNextRoundMsg), accent: "#F59E0B" });
      tryTestimonial();
    } else if (to === "To Apply") {
      tryTestimonial();
    } else if (to === "Rejected") {
      setHasRejected(true);
      setRejectionCount((prev) => prev + 1);
      const mode = pickRejectionMode(lastRejectionMode);

      if (mode === "silent") {
        setInterrupt({ mode: "silent", content: "", loading: false, company: job.company, jobId: job.id });
      } else if (mode === "breathing") {
        setInterrupt({ mode: "breathing", content: "", loading: false, jobId: job.id });
      } else {
        setInterrupt({ mode: "api", content: "", loading: true, company: job.company, jobId: job.id });
        try {
          const res  = await fetch("/api/interrupt", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jobTitle: job.title, company: job.company }),
          });
          const data = await res.json();
          setInterrupt((prev) => prev ? { ...prev, content: data.content, loading: false } : null);
        } catch {
          setInterrupt((prev) => prev ? { ...prev, content: "Take a breath.", loading: false } : null);
        }
      }
    }
  }

  // ── Add card ──────────────────────────────────────────────────────────────
  function commitAdd() {
    if (!newCompany.trim() || !newTitle.trim() || !addingTo) return;
    setJobs((prev) => [
      ...prev,
      { id: crypto.randomUUID(), company: newCompany.trim(), title: newTitle.trim(), column: addingTo, createdAt: Date.now() },
    ]);
    setNewCompany(""); setNewTitle(""); setAddingTo(null);
  }

  // ── Drag ──────────────────────────────────────────────────────────────────
  function onDragStart(e: React.DragEvent, jobId: string) {
    e.dataTransfer.setData("jobId", jobId);
    e.dataTransfer.effectAllowed = "move";
    setDragId(jobId);
  }
  function onDragOver(e: React.DragEvent, col: Column) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOver(col);
  }
  function onDragLeave(e: React.DragEvent) {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null);
  }
  function onDrop(e: React.DragEvent, col: Column) {
    e.preventDefault();
    const id = e.dataTransfer.getData("jobId");
    if (id) moveCard(id, col);
    setDragId(null); setDragOver(null);
  }

  // ── Derived pipeline stats ────────────────────────────────────────────────
  const now      = Date.now();
  const inMotion = jobs.filter((j) => j.column !== "Rejected").length;
  const thisWeek = jobs.filter((j) => now - j.createdAt < ONE_WEEK_MS).length;
  const rejected = jobs.filter((j) => j.column === "Rejected").length;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      data-theme={dark ? "dark" : "light"}
      style={{ minHeight: "100vh", backgroundColor: T.pageBg, padding: "2.5rem 2.5rem 5rem", transition: "background-color 0.2s" }}
    >
      {/* ── Hero header ── */}
      <div style={{ maxWidth: "1400px", margin: "0 auto 0", position: "relative" }}>
        {/* Theme toggle — absolute top-right */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          style={{ position: "absolute", top: 0, right: 0, width: "34px", height: "34px", borderRadius: "50%", backgroundColor: T.toggleBg, border: `1px solid ${T.toggleBorder}`, display: "flex", alignItems: "center", justifyContent: "center", color: T.toggleIcon, transition: "background-color 0.2s" }}
        >
          {dark ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/> <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/> <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/> <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/> <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>

        {/* Centered hero content */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.125rem", padding: "1.5rem 0 2rem" }}>

          {/* Photo + connector + employer circle */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
            {/* Emily */}
            <div style={{ width: 52, height: 52, borderRadius: "50%", overflow: "hidden", boxShadow: "0 0 0 2px #F59E0B, 0 0 0 5px rgba(245,158,11,0.12)", flexShrink: 0 }}>
              {/* Add emilyyorgey_1.png to /public to show photo */}
              <img
                src="/emilyyorgey_1.png"
                alt="Emily Yorgey"
                width={52}
                height={52}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>

            {/* Connector */}
            <span style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "1rem", color: T.textMuted, userSelect: "none", lineHeight: 1, opacity: 0.5 }}>
              →
            </span>

            {/* Unknown employer */}
            <div style={{ width: 52, height: 52, borderRadius: "50%", border: `2px dashed ${dark ? "#2D3748" : "#C4C4C2"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontFamily: "var(--font-dm-serif)", fontSize: "1.25rem", color: dark ? "#2D3748" : "#C4C4C2", lineHeight: 1, userSelect: "none" }}>
                ?
              </span>
            </div>
          </div>

          {/* Page title */}
          <h1 style={{ fontFamily: "var(--font-dm-serif)", fontSize: "2rem", fontWeight: 400, color: T.text, lineHeight: 1.2, textAlign: "center", margin: 0 }}>
            The Hunt
          </h1>

          {/* Pipeline health */}
          <div style={{ display: "flex", gap: "1.25rem", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-dm-mono),monospace", fontSize: "0.7rem", letterSpacing: "0.04em", color: inMotion < 3 ? "#F59E0B" : T.healthText }}>
              {inMotion} in motion
            </span>
            <span style={{ color: T.divider, fontSize: "0.7rem" }}>·</span>
            <span style={{ fontFamily: "var(--font-dm-mono),monospace", fontSize: "0.7rem", letterSpacing: "0.04em", color: T.healthText }}>
              {thisWeek} this week
            </span>
            <span style={{ color: T.divider, fontSize: "0.7rem" }}>·</span>
            <span style={{ fontFamily: "var(--font-dm-mono),monospace", fontSize: "0.7rem", letterSpacing: "0.04em", color: T.healthText }}>
              {rejected} rejections
            </span>
          </div>
        </div>
      </div>

      {/* ── Kanban board ── */}
      <div style={{ maxWidth: "1400px", margin: "0 auto", overflowX: "auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(240px, 1fr))", gap: "1rem", alignItems: "start" }}>

          {COLUMNS.map((col) => {
            const colJobs      = jobs.filter((j) => j.column === col.id);
            const isOver       = dragOver === col.id;
            const isAdding     = addingTo === col.id;
            const showStrengths =
              col.id === "Applied" &&
              !strengthsCardDismissed &&
              colJobs.length >= 3;

            return (
              <div
                key={col.id}
                onDragOver={(e) => onDragOver(e, col.id)}
                onDragLeave={onDragLeave}
                onDrop={(e) => onDrop(e, col.id)}
                style={{ backgroundColor: T.columnBg, borderRadius: "10px", padding: "0.875rem", border: `2px solid ${isOver ? col.dot : "transparent"}`, transition: "border-color 0.15s" }}
              >
                {/* Column header */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", paddingBottom: "0.75rem", marginBottom: "0.75rem", borderBottom: `1px solid ${T.divider}` }}>
                  <div style={{ width: "7px", height: "7px", borderRadius: "50%", backgroundColor: col.dot, flexShrink: 0 }} />
                  <span style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", color: T.colHeader }}>
                    {col.id}
                  </span>
                  <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "0.625rem" }}>
                    {col.id === "To Apply" && (
                      <button
                        onClick={() => setTriageOpen(true)}
                        style={{
                          background: "transparent",
                          border: "none",
                          fontFamily: "var(--font-dm-mono), monospace",
                          fontSize: "0.62rem",
                          color: "#F59E0B",
                          letterSpacing: "0.04em",
                          cursor: "pointer",
                          padding: 0,
                          whiteSpace: "nowrap",
                        }}
                      >
                        ✦ New opportunities ({triageQueue.length})
                      </button>
                    )}
                    <span style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.68rem", color: T.textMuted }}>
                      {colJobs.length}
                    </span>
                  </div>
                </div>

                {/* ── Strengths card ── */}
                {showStrengths && (
                  <div style={{ backgroundColor: dark ? "#1A1500" : "#FDFCF8", borderLeft: "3px solid #F59E0B", borderRadius: "0 8px 8px 0", padding: "0.75rem 0.75rem 0.75rem 0.875rem", marginBottom: "0.5rem", position: "relative" }}>
                    <button
                      onClick={() => setStrengthsCardDismissed(true)}
                      style={{ position: "absolute", top: "0.5rem", right: "0.5rem", background: "transparent", border: "none", color: T.textMuted, fontSize: "0.8rem", lineHeight: 1, padding: "2px" }}
                    >
                      ×
                    </button>
                    <p style={{ fontFamily: "var(--font-dm-serif)", fontSize: "0.9rem", color: dark ? "#E8E3D0" : "#1C1C1E", lineHeight: 1.4, marginBottom: "0.3rem", paddingRight: "1rem" }}>
                      You've put yourself out there 3 times.
                    </p>
                    <p style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.72rem", color: dark ? "#6B7280" : "#9CA3AF", marginBottom: "0.75rem", lineHeight: 1.4 }}>
                      What are you bringing to every one of these roles?
                    </p>
                    {strengthsSaved ? (
                      <p style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.8rem", color: "#F59E0B", lineHeight: 1.4 }}>
                        ✦ {strengthsSaved}
                      </p>
                    ) : (
                      <input
                        value={strengthsInput}
                        onChange={(e) => setStrengthsInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter" && strengthsInput.trim()) setStrengthsSaved(strengthsInput.trim()); }}
                        placeholder="One strength you're showing up with..."
                        style={{ width: "100%", backgroundColor: "transparent", border: "none", borderBottom: `1px solid ${dark ? "rgba(245,158,11,0.25)" : "rgba(245,158,11,0.35)"}`, color: dark ? "#E8E3D0" : "#1C1C1E", fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.78rem", padding: "0.25rem 0", outline: "none" }}
                      />
                    )}
                  </div>
                )}

                {/* ── Job cards ── */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {colJobs.map((job) => {
                    const isDragging = dragId === job.id;
                    const menuOpen   = openMenu === job.id;
                    const otherCols  = COLUMNS.filter((c) => c.id !== job.column);
                    const jobNote    = notes[job.id];

                    return (
                      <div
                        key={job.id}
                        draggable
                        onDragStart={(e) => onDragStart(e, job.id)}
                        onDragEnd={() => { setDragId(null); setDragOver(null); }}
                        style={{ backgroundColor: T.cardBg, border: `1px solid ${T.cardBorder}`, borderRadius: "8px", padding: "0.75rem", boxShadow: T.cardShadow, opacity: isDragging ? 0.35 : 1, cursor: isDragging ? "grabbing" : "grab", transition: "opacity 0.15s", position: "relative" }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <p style={{ fontFamily: "var(--font-dm-serif)", fontSize: "0.95rem", fontWeight: 400, color: T.text, lineHeight: 1.35, marginBottom: "0.2rem", wordBreak: "break-word" }}>
                              {job.company}
                            </p>
                            <p style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.72rem", color: T.textMuted, lineHeight: 1.4, wordBreak: "break-word" }}>
                              {job.title}
                            </p>

                            {/* Note indicator */}
                            {jobNote && (
                              <div
                                style={{ display: "inline-block", position: "relative", marginTop: "0.4rem" }}
                                onMouseEnter={() => setHoveredNoteId(job.id)}
                                onMouseLeave={() => setHoveredNoteId(null)}
                              >
                                <span style={{ fontSize: "0.7rem", cursor: "default" }}>📝</span>
                                {hoveredNoteId === job.id && (
                                  <div style={{ position: "absolute", bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)", backgroundColor: T.menuBg, border: `1px solid ${T.cardBorder}`, borderRadius: "6px", padding: "0.5rem 0.75rem", fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.72rem", color: T.textMuted, whiteSpace: "normal", textAlign: "left", boxShadow: T.menuShadow, zIndex: 30, maxWidth: "200px", minWidth: "120px", lineHeight: 1.5, pointerEvents: "none" }}>
                                    {jobNote}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Move menu */}
                          <div style={{ position: "relative", flexShrink: 0 }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); setOpenMenu(menuOpen ? null : job.id); }}
                              style={{ background: "transparent", border: "none", color: T.textMuted, padding: "2px 3px", fontSize: "0.9rem", letterSpacing: "0.05em", lineHeight: 1, borderRadius: "4px", opacity: 0.6 }}
                            >
                              ···
                            </button>

                            {menuOpen && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                style={{ position: "absolute", right: 0, top: "calc(100% + 4px)", backgroundColor: T.menuBg, border: `1px solid ${T.cardBorder}`, borderRadius: "8px", boxShadow: T.menuShadow, zIndex: 20, minWidth: "148px", overflow: "hidden" }}
                              >
                                <p style={{ fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.6rem", color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", padding: "0.55rem 0.75rem 0.3rem" }}>
                                  Move to
                                </p>
                                {otherCols.map((c) => (
                                  <button
                                    key={c.id}
                                    onClick={() => moveCard(job.id, c.id)}
                                    style={{ display: "flex", alignItems: "center", gap: "0.55rem", width: "100%", padding: "0.45rem 0.75rem", background: "transparent", border: "none", fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.78rem", color: T.text, textAlign: "left", transition: "background 0.1s" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = dark ? "rgba(255,255,255,0.04)" : "#F7F7F5")}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                                  >
                                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: c.dot, flexShrink: 0 }} />
                                    {c.id}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add card */}
                {isAdding ? (
                  <div style={{ marginTop: colJobs.length > 0 || showStrengths ? "0.5rem" : 0, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <input autoFocus value={newCompany} onChange={(e) => setNewCompany(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setAddingTo(null)} placeholder="Company" style={inputStyle(T)} />
                    <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") commitAdd(); if (e.key === "Escape") setAddingTo(null); }} placeholder="Role" style={inputStyle(T)} />
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button onClick={commitAdd} style={{ flex: 1, padding: "0.4rem", backgroundColor: col.dot, border: "none", borderRadius: "6px", fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.75rem", color: "#fff" }}>
                        Add
                      </button>
                      <button onClick={() => setAddingTo(null)} style={{ padding: "0.4rem 0.65rem", backgroundColor: "transparent", border: `1px solid ${T.inputBorder}`, borderRadius: "6px", fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.75rem", color: T.textMuted }}>
                        ✕
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => { setAddingTo(col.id); setNewCompany(""); setNewTitle(""); }}
                    style={{ marginTop: colJobs.length > 0 || showStrengths ? "0.5rem" : 0, display: "flex", alignItems: "center", gap: "0.4rem", width: "100%", padding: "0.45rem 0.2rem", backgroundColor: "transparent", border: "none", fontFamily: "system-ui,-apple-system,sans-serif", fontSize: "0.75rem", color: T.addBtn, transition: "color 0.15s" }}
                  >
                    <span style={{ fontSize: "1rem", lineHeight: 1 }}>+</span> Add card
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Overlays ── */}
      {interrupt && (
        <InterruptModal
          mode={interrupt.mode}
          content={interrupt.content}
          loading={interrupt.loading}
          company={interrupt.company}
          jobId={interrupt.jobId}
          rejectionCount={rejectionCount}
          onNote={handleNote}
          onClose={() => setInterrupt(null)}
        />
      )}

      {toast && (
        <RewardToast
          message={toast.message}
          accent={toast.accent}
          dark={dark}
          onDismiss={() => setToast(null)}
        />
      )}

      {testimonialModal && (
        <TestimonialModal
          testimonial={testimonialModal}
          dark={dark}
          onDismiss={() => setTestimonialModal(null)}
        />
      )}

      <TriageDrawer
        open={triageOpen}
        queue={triageQueue}
        dark={dark}
        onQueueChange={setTriageQueue}
        onAddToBoard={handleAddFromTriage}
        onClose={() => setTriageOpen(false)}
      />
    </div>
  );
}

function inputStyle(T: typeof LIGHT): React.CSSProperties {
  return {
    backgroundColor: T.cardBg,
    border: `1px solid ${T.inputBorder}`,
    borderRadius: "6px",
    padding: "0.45rem 0.6rem",
    fontFamily: "system-ui,-apple-system,sans-serif",
    fontSize: "0.8rem",
    color: T.text,
    width: "100%",
  };
}
