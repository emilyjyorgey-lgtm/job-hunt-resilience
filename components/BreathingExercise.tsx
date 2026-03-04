"use client";

import { useEffect, useState } from "react";

const PHASE_DURATION = 4; // seconds per phase
const TOTAL_PHASES = 4;
const TOTAL_CYCLES = 3;
const CYCLE_DURATION = PHASE_DURATION * TOTAL_PHASES; // 16s
const TOTAL_DURATION = CYCLE_DURATION * TOTAL_CYCLES; // 48s

const PHASE_LABELS = ["Inhale", "Hold", "Exhale", "Hold"];

export default function BreathingExercise({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const e = (Date.now() - start) / 1000;
      if (e >= TOTAL_DURATION) {
        setElapsed(TOTAL_DURATION);
        clearInterval(interval);
      } else {
        setElapsed(e);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const done = elapsed >= TOTAL_DURATION;
  const withinCycle = elapsed % CYCLE_DURATION;
  const phaseIdx = Math.min(Math.floor(withinCycle / PHASE_DURATION), 3);
  const currentCycle = Math.min(
    Math.floor(elapsed / CYCLE_DURATION) + 1,
    TOTAL_CYCLES
  );

  if (done) {
    return (
      <div style={doneWrap}>
        <p style={doneText}>Three cycles complete.</p>
        <button onClick={onComplete} style={continueBtn}>
          continue
        </button>
      </div>
    );
  }

  return (
    <div style={wrap}>
      <div style={circleWrap}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "1px solid #2D3748",
            animation: `box-breathe ${CYCLE_DURATION}s linear ${TOTAL_CYCLES}`,
            animationFillMode: "forwards",
          }}
        />
        <span style={phaseText}>{PHASE_LABELS[phaseIdx]}</span>
      </div>

      <p style={cycleText}>
        {currentCycle}&thinsp;/&thinsp;{TOTAL_CYCLES}
      </p>
    </div>
  );
}

const wrap: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "2.5rem",
  paddingTop: "1rem",
};

const circleWrap: React.CSSProperties = {
  position: "relative",
  width: "180px",
  height: "180px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const phaseText: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.65rem",
  color: "#6B7280",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const cycleText: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.6rem",
  color: "#374151",
  letterSpacing: "0.1em",
};

const doneWrap: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "2rem",
  paddingTop: "1rem",
};

const doneText: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.75rem",
  color: "#6B7280",
};

const continueBtn: React.CSSProperties = {
  fontFamily: "var(--font-dm-mono)",
  fontSize: "0.65rem",
  color: "#9CA3AF",
  background: "transparent",
  border: "none",
  borderBottom: "1px solid #374151",
  paddingBottom: "2px",
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
};
