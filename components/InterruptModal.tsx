"use client";

import { useState } from "react";
import BreathingExercise from "./BreathingExercise";

// ── Reframe questions ─────────────────────────────────────────────────────────

const REFRAME_QUESTIONS = [
  "What would you say to a friend who just got this exact rejection?",
  "What does this rejection tell you about what you actually want?",
  "What's one thing about your application you're genuinely proud of?",
  "If this were chapter 3 of your story, what happens in chapter 10?",
  "What would you do differently — and is that actually useful information?",
];

let lastReframe: string | null = null;

function pickReframe(): string {
  const pool = REFRAME_QUESTIONS.filter((q) => q !== lastReframe);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  lastReframe = chosen;
  return chosen;
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  mode: "api" | "breathing" | "silent";
  content: string;
  loading: boolean;
  company?: string;
  jobId?: string;
  rejectionCount: number;
  onNote: (jobId: string, note: string) => void;
  onClose: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function InterruptModal({
  mode,
  content,
  loading,
  company,
  jobId,
  rejectionCount,
  onNote,
  onClose,
}: Props) {
  const [showBreathing, setShowBreathing] = useState(mode === "breathing");
  const [noteText, setNoteText] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  // Picks once on mount — no repeat from last session
  const [reframe] = useState(() => pickReframe());

  const isThird = rejectionCount === 3;

  function submitNote() {
    if (!noteText.trim() || !jobId) return;
    onNote(jobId, noteText.trim());
    setNoteSaved(true);
  }

  // ── Shared: third rejection header ───────────────────────────────────────
  const ThirdHeader = isThird ? (
    <div style={thirdWrap}>
      <p style={thirdNumeral}>3</p>
      <p style={thirdHeading}>Three rejections in.</p>
      <p style={thirdSubtext}>
        You're not failing. You're in the part of the process most people
        never see — because they stopped applying.
      </p>
      <div style={thirdDivider} />
    </div>
  ) : null;

  // ── Breathing view ────────────────────────────────────────────────────────
  if (showBreathing) {
    return (
      <div style={overlay}>
        <div style={inner}>
          {ThirdHeader}
          <BreathingExercise onComplete={onClose} />
          <button onClick={onClose} style={{ ...actionBtn, marginTop: "1.25rem" }}>
            Skip
          </button>
        </div>
      </div>
    );
  }

  // ── Silent view ───────────────────────────────────────────────────────────
  if (mode === "silent") {
    return (
      <div style={overlay}>
        <div style={inner}>
          {ThirdHeader}
          <p style={silentText}>{company}&thinsp;—&thinsp;noted.</p>
          <button onClick={onClose} style={actionBtn}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  // ── API view ──────────────────────────────────────────────────────────────
  return (
    <div style={overlay}>
      <div style={accentBar} />
      <div style={inner}>
        {ThirdHeader}

        {/* Main content */}
        <div style={contentArea}>
          {loading ? (
            <span style={loadingText}>...</span>
          ) : (
            <p style={bodyText}>{content}</p>
          )}
        </div>

        {/* Reframe question — only after content loads */}
        {!loading && (
          <>
            <div style={hairline} />
            <p style={reframeText}>{reframe}</p>
          </>
        )}

        {/* Micro-action note — only after content loads */}
        {!loading && (
          <>
            <div style={hairline} />
            <div style={noteWrap}>
              <p style={noteLabel}>One thing to do differently?</p>
              {/* data-theme forces dark placeholder regardless of page theme */}
              <div data-theme="dark" style={{ width: "100%" }}>
                {noteSaved ? (
                  <p style={noteSavedStyle}>{noteText}</p>
                ) : (
                  <input
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && submitNote()}
                    placeholder="Optional — just for you"
                    style={noteInput}
                  />
                )}
              </div>
            </div>
          </>
        )}

        {/* Actions */}
        <div style={actions}>
          <button
            onClick={() => setShowBreathing(true)}
            style={actionBtn}
            disabled={loading}
          >
            Breathe
          </button>
          <button onClick={onClose} style={actionBtn}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  backgroundColor: "#080A0F",
  zIndex: 50,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  overflowY: "auto",
  padding: "3rem 2rem 4rem",
  animation: "fade-in 0.35s ease forwards",
};

const accentBar: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  height: "2px",
  backgroundColor: "#EF4444",
};

const inner: React.CSSProperties = {
  maxWidth: "560px",
  width: "100%",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  margin: "auto",
};

// ── Third rejection ───────────────────────────────────────────────────────────

const thirdWrap: React.CSSProperties = {
  marginBottom: "2rem",
  width: "100%",
};

const thirdNumeral: React.CSSProperties = {
  fontFamily: "var(--font-dm-serif)",
  fontSize: "7rem",
  color: "#1F2937",
  lineHeight: 1,
  fontWeight: 400,
  marginBottom: "0.75rem",
};

const thirdHeading: React.CSSProperties = {
  fontFamily: "var(--font-dm-serif)",
  fontSize: "1.625rem",
  color: "#E8E6E1",
  fontWeight: 400,
  marginBottom: "0.875rem",
};

const thirdSubtext: React.CSSProperties = {
  fontFamily: "Georgia, 'Times New Roman', serif",
  fontSize: "0.925rem",
  color: "#4B5563",
  lineHeight: 1.75,
  maxWidth: "400px",
  margin: "0 auto 1.75rem",
};

const thirdDivider: React.CSSProperties = {
  height: "1px",
  backgroundColor: "#1A2030",
  maxWidth: "200px",
  margin: "0 auto",
};

// ── Content ───────────────────────────────────────────────────────────────────

const contentArea: React.CSSProperties = {
  minHeight: "6rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "1.75rem 0",
};

const bodyText: React.CSSProperties = {
  fontFamily: "var(--font-dm-serif)",
  fontSize: "1.625rem",
  color: "#E8E6E1",
  lineHeight: 1.65,
  fontWeight: 400,
};

const silentText: React.CSSProperties = {
  fontFamily: "var(--font-dm-serif)",
  fontSize: "1.5rem",
  color: "#6B7280",
  fontWeight: 400,
  letterSpacing: "0.01em",
  marginBottom: "2.5rem",
  marginTop: "1rem",
};

const loadingText: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.75rem",
  color: "#374151",
  letterSpacing: "0.2em",
};

// ── Reframe ───────────────────────────────────────────────────────────────────

const hairline: React.CSSProperties = {
  width: "100%",
  height: "1px",
  backgroundColor: "#131920",
};

const reframeText: React.CSSProperties = {
  fontFamily: "Georgia, 'Times New Roman', serif",
  fontSize: "0.88rem",
  color: "#4B5563",
  fontStyle: "italic",
  lineHeight: 1.75,
  padding: "1.25rem 0",
  maxWidth: "420px",
};

// ── Note ─────────────────────────────────────────────────────────────────────

const noteWrap: React.CSSProperties = {
  width: "100%",
  padding: "1.25rem 0",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "0.65rem",
};

const noteLabel: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.58rem",
  color: "#2D3748",
  letterSpacing: "0.13em",
  textTransform: "uppercase",
};

const noteInput: React.CSSProperties = {
  backgroundColor: "transparent",
  border: "none",
  borderBottom: "1px solid #1A2030",
  color: "#9CA3AF",
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.8rem",
  padding: "0.3rem 0",
  width: "280px",
  textAlign: "center",
  outline: "none",
  display: "block",
  margin: "0 auto",
};

const noteSavedStyle: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.78rem",
  color: "#6B7280",
  fontStyle: "italic",
};

// ── Actions ───────────────────────────────────────────────────────────────────

const actions: React.CSSProperties = {
  display: "flex",
  gap: "2.5rem",
  justifyContent: "center",
  marginTop: "2rem",
};

const actionBtn: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.65rem",
  color: "#6B7280",
  background: "transparent",
  border: "none",
  letterSpacing: "0.12em",
  textTransform: "uppercase" as const,
  padding: 0,
  transition: "color 0.15s",
};
