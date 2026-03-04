"use client";

import { useState, useEffect, useRef } from "react";

// ── Data ──────────────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  {
    quote:
      "She consistently impressed me with her exceptional skills in transforming product deliverables into a usable and visual framework to rally stakeholders behind. She excels at translating ambiguous user feedback into an elegant visualized plan. An invaluable asset to any team.",
    name: "Josh Resnick",
    role: "Chief Technology Officer, SecurityHQ",
  },
  {
    quote:
      "What really sets Emily apart is her ability to stimulate dialogue and reflection. She asks provocative, thoughtful questions and introduces interesting vectors of thought that push projects in richer, more meaningful directions.",
    name: "Matt Cross Smith",
    role: "Product Management Director, Modulous",
  },
  {
    quote:
      "Emily was absolutely key to the journey from MVP to launch of our flagship B2B app Tessa. What struck me most was her ability to efficiently investigate and understand complex problems and translate them into clear and beautiful user experiences.",
    name: "Nick Black",
    role: "Senior Product Designer, Modulous",
  },
  {
    quote:
      "She is a dedicated, passionate designer who cares deeply about her work and the impact it has on users and society at large. She is also an excellent team player, always positive, curious and hard working. She would be an asset to any design team.",
    name: "Coraline Faurie",
    role: "CPTO, Modulous",
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  dark: boolean;
}

export default function TestimonialStrip({ dark }: Props) {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const currentRef = useRef(0);

  // Fade to a new index without stale-closure issues
  function goTo(next: number) {
    if (next === currentRef.current) return;
    setVisible(false);
    setTimeout(() => {
      currentRef.current = next;
      setIdx(next);
      setVisible(true);
    }, 450);
  }

  // Auto-advance every 8 s
  useEffect(() => {
    const id = setInterval(() => {
      goTo((currentRef.current + 1) % TESTIMONIALS.length);
    }, 8000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const t = TESTIMONIALS[idx];

  // ── Theme ─────────────────────────────────────────────────────────────────
  const bg          = dark ? "#0D0F14"                  : "#FDFCF8";
  const borderColor = dark ? "rgba(255,255,255,0.06)"   : "#E5E5E3";
  const quoteColor  = dark ? "#D1CFC9"                  : "#2C2B28";
  const mutedColor  = dark ? "#4B5563"                  : "#A8A49E";
  const dotActive   = "#F59E0B";
  const dotInactive = dark ? "#1F2937"                  : "#D1CEC8";

  return (
    <div
      style={{
        backgroundColor: bg,
        borderTop:    `1px solid ${borderColor}`,
        borderBottom: `1px solid ${borderColor}`,
        padding: "1.75rem 2rem",
        marginBottom: "2rem",
        transition: "background-color 0.2s",
      }}
    >
      {/* "WHAT PEOPLE SAY" label */}
      <p
        style={{
          textAlign: "center",
          fontFamily: "var(--font-dm-mono), monospace",
          fontSize: "0.58rem",
          color: mutedColor,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          marginBottom: "1.25rem",
        }}
      >
        What people say
      </p>

      {/* Arrows + quote row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          maxWidth: "760px",
          margin: "0 auto",
        }}
      >
        {/* Left arrow */}
        <button
          aria-label="Previous"
          onClick={() =>
            goTo((currentRef.current - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
          }
          style={arrowBtn(mutedColor)}
        >
          ←
        </button>

        {/* Quote */}
        <div
          style={{
            flex: 1,
            textAlign: "center",
            opacity: visible ? 1 : 0,
            transition: "opacity 0.45s ease",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-dm-serif)",
              fontStyle: "italic",
              fontSize: "0.95rem",
              color: quoteColor,
              lineHeight: 1.8,
              marginBottom: "0.875rem",
            }}
          >
            &ldquo;{t.quote}&rdquo;
          </p>
          <p
            style={{
              fontFamily: "var(--font-dm-mono), monospace",
              fontSize: "0.68rem",
              color: mutedColor,
              letterSpacing: "0.03em",
            }}
          >
            — {t.name},{" "}
            <span style={{ fontWeight: 300, opacity: 0.75 }}>{t.role}</span>
          </p>
        </div>

        {/* Right arrow */}
        <button
          aria-label="Next"
          onClick={() =>
            goTo((currentRef.current + 1) % TESTIMONIALS.length)
          }
          style={arrowBtn(mutedColor)}
        >
          →
        </button>
      </div>

      {/* Dot indicators */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "0.4rem",
          marginTop: "1.25rem",
        }}
      >
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            aria-label={`Testimonial ${i + 1}`}
            onClick={() => goTo(i)}
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              backgroundColor: i === idx ? dotActive : dotInactive,
              border: "none",
              padding: 0,
              cursor: "pointer",
              transition: "background-color 0.25s",
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function arrowBtn(color: string): React.CSSProperties {
  return {
    background: "transparent",
    border: "none",
    color,
    fontSize: "1rem",
    padding: "0.4rem 0.5rem",
    cursor: "pointer",
    flexShrink: 0,
    lineHeight: 1,
    transition: "opacity 0.15s",
    userSelect: "none" as const,
  };
}
