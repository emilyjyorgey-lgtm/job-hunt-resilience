"use client";

import { useState, useEffect, useRef } from "react";

interface Props {
  message: string;
  accent: string;
  dark: boolean;
  onDismiss: () => void;
}

function emojiFor(accent: string): string {
  if (accent === "#60A5FA") return "🎯";
  if (accent === "#F59E0B") return "✨";
  return "💪";
}

export default function RewardToast({ message, accent, dark, onDismiss }: Props) {
  const [exiting, setExiting] = useState(false);
  const autoRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const exitRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    autoRef.current = setTimeout(() => {
      setExiting(true);
      exitRef.current = setTimeout(onDismiss, 400);
    }, 3100);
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

  // Inverted contrast: dark pill on light bg, light pill on dark bg
  const bg      = dark  ? "#F9FAFB"                        : "#1A1A1A";
  const fg      = dark  ? "#1A1A1A"                        : "#F9FAFB";
  const fgMuted = dark  ? "rgba(0,0,0,0.38)"               : "rgba(255,255,255,0.38)";
  const sep     = dark  ? "rgba(0,0,0,0.10)"               : "rgba(255,255,255,0.12)";
  const shadow  = dark
    ? "0 4px 20px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)"
    : "0 4px 24px rgba(0,0,0,0.40), 0 1px 6px rgba(0,0,0,0.25)";

  return (
    <div
      style={{
        position: "fixed",
        bottom: "2rem",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          backgroundColor: bg,
          borderRadius: "9999px",
          padding: "0.6rem 0.8rem 0.6rem 1.05rem",
          boxShadow: shadow,
          pointerEvents: "auto",
          animation: exiting
            ? "toast-exit 0.4s ease forwards"
            : "toast-enter 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        }}
      >
        {/* Emoji */}
        <span style={{ fontSize: "0.95rem", lineHeight: 1, flexShrink: 0 }}>
          {emojiFor(accent)}
        </span>

        {/* Message */}
        <span
          style={{
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: "0.82rem",
            fontWeight: 500,
            color: fg,
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          {message}
        </span>

        {/* Separator */}
        <div
          style={{
            width: "1px",
            height: "13px",
            backgroundColor: sep,
            flexShrink: 0,
            margin: "0 0.2rem",
          }}
        />

        {/* Dismiss */}
        <button
          onClick={dismiss}
          style={{
            background: "transparent",
            border: "none",
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: "0.75rem",
            fontWeight: 400,
            color: fgMuted,
            padding: "0 0.2rem",
            cursor: "pointer",
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
