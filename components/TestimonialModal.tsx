"use client";

import { useState, useEffect, useRef } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface TestimonialData {
  opener: string;
  quote: string;
  name: string;
  company: string;
}

interface Props {
  testimonial: TestimonialData;
  dark: boolean;
  onDismiss: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function TestimonialModal({ testimonial, dark, onDismiss }: Props) {
  const [exiting, setExiting] = useState(false);
  const autoRef = useRef<ReturnType<typeof setTimeout>>();
  const exitRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    autoRef.current = setTimeout(() => {
      setExiting(true);
      exitRef.current = setTimeout(onDismiss, 400);
    }, 4000);
    return () => {
      clearTimeout(autoRef.current);
      clearTimeout(exitRef.current);
    };
  }, [onDismiss]);

  function dismiss() {
    clearTimeout(autoRef.current);
    clearTimeout(exitRef.current);
    setExiting(true);
    exitRef.current = setTimeout(onDismiss, 400);
  }

  const cardBg     = dark ? "#0F1117" : "#FFFFFF";
  const cardBorder = dark ? "rgba(255,255,255,0.06)" : "#E5E5E3";
  const quoteColor = dark ? "#D1CFC9" : "#2C2B28";
  const mutedColor = dark ? "#4B5563" : "#A8A49E";
  const dimissColor = dark ? "#374151" : "#C4C4C2";

  return (
    <div
      onClick={dismiss}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 45,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        backgroundColor: dark ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.28)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)" as never,
        animation: exiting
          ? "fade-in 0.4s ease reverse forwards"
          : "fade-in 0.35s ease forwards",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "520px",
          width: "100%",
          backgroundColor: cardBg,
          border: `1px solid ${cardBorder}`,
          borderRadius: "16px",
          padding: "2.5rem 2.5rem 2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.25rem",
          boxShadow: dark
            ? "0 24px 80px rgba(0,0,0,0.6)"
            : "0 24px 80px rgba(0,0,0,0.10)",
        }}
      >
        {/* Label */}
        <p
          style={{
            fontFamily: "var(--font-dm-mono), monospace",
            fontSize: "0.56rem",
            color: mutedColor,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          Someone who knows your work
        </p>

        {/* Opener */}
        <p
          style={{
            fontFamily: "var(--font-dm-mono), monospace",
            fontSize: "0.78rem",
            color: "#F59E0B",
            letterSpacing: "0.01em",
            lineHeight: 1.55,
            textAlign: "left",
            width: "100%",
          }}
        >
          {testimonial.opener}
        </p>

        {/* Quote */}
        <p
          style={{
            fontFamily: "var(--font-dm-serif)",
            fontStyle: "italic",
            fontSize: "1.3rem",
            color: quoteColor,
            lineHeight: 1.65,
            textAlign: "center",
            fontWeight: 400,
            margin: "0.25rem 0",
          }}
        >
          {testimonial.quote}
        </p>

        {/* Attribution */}
        <p
          style={{
            fontFamily: "var(--font-dm-mono), monospace",
            fontSize: "0.68rem",
            color: mutedColor,
            letterSpacing: "0.04em",
          }}
        >
          <span style={{ color: "#F59E0B" }}>✦</span> — {testimonial.name},{" "}
          {testimonial.company}
        </p>

        {/* Dismiss */}
        <button
          onClick={dismiss}
          style={{
            fontFamily: "var(--font-dm-mono), monospace",
            fontSize: "0.65rem",
            color: dimissColor,
            background: "transparent",
            border: "none",
            letterSpacing: "0.08em",
            cursor: "pointer",
            padding: "0.25rem 0",
            marginTop: "0.25rem",
          }}
        >
          back to the hunt →
        </button>
      </div>
    </div>
  );
}
