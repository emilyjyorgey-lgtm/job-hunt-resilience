"use client";

import { useState, useEffect, useCallback, useRef } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface ParsedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  type: string;
  description: string;
  requirements: string[];
  designSignals: string;
  fitScore: number;
  fitReason: string;
}

interface Props {
  open: boolean;
  queue: ParsedJob[];
  dark: boolean;
  onQueueChange: (jobs: ParsedJob[]) => void;
  onAddToBoard: (job: ParsedJob) => void;
  onClose: () => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function fitColor(score: number): string {
  if (score <= 2) return "#EF4444";
  if (score === 3) return "#F59E0B";
  return "#10B981";
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function TriageDrawer({
  open,
  queue,
  dark,
  onQueueChange,
  onAddToBoard,
  onClose,
}: Props) {
  const [urlInput, setUrlInput] = useState("");
  const [parsing, setParsing] = useState(false);
  const [closing, setClosing] = useState(false);

  // Card swipe state
  const dragXRef = useRef(0);
  const [dragX, _setDragX] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [exiting, setExiting] = useState<"left" | "right" | null>(null);

  // Handle drag-to-close
  const handleDragStartRef = useRef<number | null>(null);
  const [handleDragY, setHandleDragY] = useState(0);

  function setDragX(v: number) {
    dragXRef.current = v;
    _setDragX(v);
  }

  // Reset card drag when queue changes
  useEffect(() => {
    setDragX(0);
    dragStartRef.current = null;
    setIsDragging(false);
    setExiting(null);
  }, [queue.length]);

  // Close with animation
  function dismiss() {
    setClosing(true);
    setTimeout(onClose, 280);
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  const handleSkip = useCallback(() => {
    if (!queue[0] || exiting) return;
    setExiting("left");
    setTimeout(() => {
      onQueueChange(queue.slice(1));
      setExiting(null);
      setDragX(0);
    }, 320);
  }, [queue, exiting, onQueueChange]);

  const handleAdd = useCallback(() => {
    if (!queue[0] || exiting) return;
    setExiting("right");
    setTimeout(() => {
      onAddToBoard(queue[0]);
      onQueueChange(queue.slice(1));
      setExiting(null);
      setDragX(0);
    }, 320);
  }, [queue, exiting, onQueueChange, onAddToBoard]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") handleSkip();
      if (e.key === "ArrowRight") handleAdd();
      if (e.key === "Escape") dismiss();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, handleSkip, handleAdd]);

  // ── URL submit ────────────────────────────────────────────────────────────

  async function submitUrl() {
    const url = urlInput.trim();
    if (!url || parsing) return;
    setUrlInput("");
    setParsing(true);
    try {
      const res = await fetch("/api/parse-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      const job: ParsedJob = { ...data, id: crypto.randomUUID() };
      onQueueChange([...queue, job]);
    } catch {
      // silently ignore — user can retry
    } finally {
      setParsing(false);
    }
  }

  // ── Card pointer events ───────────────────────────────────────────────────

  function onCardPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (exiting) return;
    dragStartRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onCardPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current === null || exiting) return;
    setDragX(e.clientX - dragStartRef.current);
  }

  function onCardPointerUp() {
    if (dragStartRef.current === null) return;
    dragStartRef.current = null;
    setIsDragging(false);
    const dx = dragXRef.current;
    if (dx > 80) handleAdd();
    else if (dx < -80) handleSkip();
    else setDragX(0);
  }

  // ── Theme ─────────────────────────────────────────────────────────────────

  const bg        = dark ? "#0F1117" : "#FFFFFF";
  const cardBg    = dark ? "#161B27" : "#FFFFFF";
  const shadowBg  = dark ? "#13181F" : "#F7F6F4";
  const border    = dark ? "rgba(255,255,255,0.06)" : "#E5E5E3";
  const text      = dark ? "#F9FAFB" : "#1C1C1E";
  const muted     = dark ? "#6B7280" : "#9CA3AF";
  const divider   = dark ? "rgba(255,255,255,0.06)" : "#EDECE9";
  const inputBg   = dark ? "#0A0C11" : "#F7F7F5";
  const pillBg    = dark ? "#1A2030" : "#F0F0EE";
  const handle    = dark ? "#2D3748" : "#D1D5DB";

  // ── Card transform ────────────────────────────────────────────────────────

  const tilt = dragX / 22;
  const cardTransform = exiting === "left"
    ? "translateX(-130%) rotate(-18deg)"
    : exiting === "right"
    ? "translateX(130%) rotate(18deg)"
    : `translateX(${dragX}px) rotate(${tilt}deg)`;
  const cardTransition = exiting
    ? "transform 0.32s cubic-bezier(0.4, 0, 0.6, 1)"
    : isDragging
    ? "none"
    : "transform 0.2s ease";

  const skipOpacity = exiting === "left"  ? 1 : Math.min(1, Math.max(0, -dragX / 80));
  const addOpacity  = exiting === "right" ? 1 : Math.min(1, Math.max(0, dragX / 80));

  const current = queue[0];
  const behind  = queue.slice(1, 3);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={dismiss}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 50,
          backgroundColor: dark ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.35)",
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)" as never,
          animation: "fade-in 0.2s ease forwards",
        }}
      />

      {/* Drawer */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 51,
          maxHeight: "85vh",
          backgroundColor: bg,
          borderRadius: "16px 16px 0 0",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: closing
            ? "drawer-exit 0.28s cubic-bezier(0.4, 0, 1, 1) forwards"
            : "drawer-enter 0.32s cubic-bezier(0.32, 0.72, 0, 1) forwards",
          boxShadow: "0 -4px 40px rgba(0,0,0,0.18)",
        }}
      >
        {/* ── Handle ── */}
        <div
          style={{
            padding: "0.75rem 0 0.5rem",
            display: "flex",
            justifyContent: "center",
            cursor: "ns-resize",
            flexShrink: 0,
            userSelect: "none",
          }}
          onPointerDown={(e) => {
            handleDragStartRef.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (handleDragStartRef.current === null) return;
            setHandleDragY(Math.max(0, e.clientY - handleDragStartRef.current));
          }}
          onPointerUp={() => {
            if (handleDragY > 60) dismiss();
            handleDragStartRef.current = null;
            setHandleDragY(0);
          }}
        >
          <div
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: handle,
              transform: `translateY(${Math.min(handleDragY * 0.3, 8)}px)`,
              transition: handleDragStartRef.current ? "none" : "transform 0.2s",
            }}
          />
        </div>

        {/* ── Header ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "0.5rem 1.5rem 0.875rem",
            gap: "1rem",
            flexShrink: 0,
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-dm-serif)",
              fontSize: "1.25rem",
              fontWeight: 400,
              color: text,
              margin: 0,
              flex: 1,
            }}
          >
            New Opportunities
          </h2>
          <span
            style={{
              fontFamily: "var(--font-dm-mono), monospace",
              fontSize: "0.65rem",
              color: muted,
              letterSpacing: "0.05em",
            }}
          >
            {queue.length} in queue
          </span>
          <button
            onClick={dismiss}
            style={{
              background: "transparent",
              border: "none",
              color: muted,
              fontSize: "1.2rem",
              lineHeight: 1,
              padding: "0.2rem",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: divider, flexShrink: 0 }} />

        {/* ── URL Input ── */}
        <div
          style={{
            display: "flex",
            gap: "0.6rem",
            padding: "0.875rem 1.5rem",
            flexShrink: 0,
          }}
        >
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitUrl()}
            placeholder="Paste a Seek, LinkedIn or Indeed URL..."
            style={{
              flex: 1,
              backgroundColor: inputBg,
              border: `1px solid ${border}`,
              borderRadius: 8,
              padding: "0.625rem 0.875rem",
              fontFamily: "var(--font-dm-mono), monospace",
              fontSize: "0.78rem",
              color: text,
              outline: "none",
            }}
          />
          <button
            onClick={submitUrl}
            disabled={!urlInput.trim() || parsing}
            style={{
              backgroundColor: "#F59E0B",
              border: "none",
              borderRadius: 8,
              padding: "0.625rem 1.125rem",
              fontFamily: "var(--font-dm-mono), monospace",
              fontSize: "0.75rem",
              color: "#fff",
              letterSpacing: "0.04em",
              opacity: !urlInput.trim() || parsing ? 0.45 : 1,
              transition: "opacity 0.15s",
              cursor: !urlInput.trim() || parsing ? "default" : "pointer",
            }}
          >
            {parsing && queue.length === 0 ? "..." : "Add"}
          </button>
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: divider, flexShrink: 0 }} />

        {/* ── Content area ── */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: queue.length > 0 ? "flex-start" : "center",
            padding: queue.length > 0 ? "1.25rem 1.5rem 0" : "1.5rem",
            overflowY: "auto",
          }}
        >
          {/* Empty state */}
          {!parsing && queue.length === 0 && (
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  fontFamily: "var(--font-dm-serif)",
                  fontSize: "1.5rem",
                  color: dark ? "#2D3748" : "#D1CEC8",
                  marginBottom: "0.625rem",
                  lineHeight: 1,
                }}
              >
                ✦
              </p>
              <p
                style={{
                  fontFamily: "var(--font-dm-mono), monospace",
                  fontSize: "0.72rem",
                  color: muted,
                  letterSpacing: "0.06em",
                }}
              >
                Paste a job URL to start triaging
              </p>
            </div>
          )}

          {/* Parsing skeleton (no cards yet) */}
          {parsing && queue.length === 0 && (
            <div
              style={{
                width: "100%",
                maxWidth: 480,
                backgroundColor: inputBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: "2rem",
                textAlign: "center",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-dm-mono), monospace",
                  fontSize: "0.72rem",
                  color: muted,
                  letterSpacing: "0.12em",
                  animation: "fade-in 0.6s ease infinite alternate",
                }}
              >
                Parsing...
              </p>
            </div>
          )}

          {/* Card stack */}
          {queue.length > 0 && (
            <>
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: 480,
                  height: "clamp(300px, calc(85vh - 320px), 400px)",
                  alignSelf: "center",
                }}
              >
                {/* Shadow cards */}
                {behind.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: shadowBg,
                      border: `1px solid ${border}`,
                      borderRadius: 12,
                      transform: `translateY(${(i + 1) * 7}px) scale(${1 - (i + 1) * 0.03})`,
                      transformOrigin: "top center",
                      zIndex: 8 - i,
                      pointerEvents: "none",
                    }}
                  />
                ))}

                {/* Active card */}
                <div
                  onPointerDown={onCardPointerDown}
                  onPointerMove={onCardPointerMove}
                  onPointerUp={onCardPointerUp}
                  onPointerCancel={onCardPointerUp}
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: cardBg,
                    border: `1px solid ${border}`,
                    borderRadius: 12,
                    padding: "1.375rem",
                    overflowY: "auto",
                    cursor: isDragging ? "grabbing" : "grab",
                    transform: cardTransform,
                    transition: cardTransition,
                    zIndex: 10,
                    userSelect: "none",
                    touchAction: "none",
                    boxShadow: dark
                      ? "0 8px 32px rgba(0,0,0,0.5)"
                      : "0 8px 32px rgba(0,0,0,0.09)",
                  }}
                >
                  {/* SKIP stamp */}
                  <div
                    style={{
                      position: "absolute",
                      top: 18,
                      right: 18,
                      opacity: skipOpacity,
                      border: "2px solid #EF4444",
                      borderRadius: 4,
                      padding: "2px 7px",
                      fontFamily: "var(--font-dm-mono), monospace",
                      fontSize: "0.7rem",
                      color: "#EF4444",
                      letterSpacing: "0.1em",
                      fontWeight: 600,
                      transform: "rotate(12deg)",
                      pointerEvents: "none",
                    }}
                  >
                    SKIP
                  </div>

                  {/* ADD stamp */}
                  <div
                    style={{
                      position: "absolute",
                      top: 18,
                      left: 18,
                      opacity: addOpacity,
                      border: "2px solid #10B981",
                      borderRadius: 4,
                      padding: "2px 7px",
                      fontFamily: "var(--font-dm-mono), monospace",
                      fontSize: "0.7rem",
                      color: "#10B981",
                      letterSpacing: "0.1em",
                      fontWeight: 600,
                      transform: "rotate(-12deg)",
                      pointerEvents: "none",
                    }}
                  >
                    ADD
                  </div>

                  {/* Company */}
                  <p
                    style={{
                      fontFamily: "var(--font-dm-serif)",
                      fontSize: "1.5rem",
                      color: text,
                      lineHeight: 1.2,
                      marginBottom: "0.2rem",
                    }}
                  >
                    {current.company}
                  </p>

                  {/* Title */}
                  <p
                    style={{
                      fontFamily: "system-ui, -apple-system, sans-serif",
                      fontSize: "0.9rem",
                      color: text,
                      marginBottom: "0.625rem",
                    }}
                  >
                    {current.title}
                  </p>

                  {/* Meta */}
                  <p
                    style={{
                      fontFamily: "var(--font-dm-mono), monospace",
                      fontSize: "0.67rem",
                      color: muted,
                      letterSpacing: "0.03em",
                      marginBottom: "0.875rem",
                    }}
                  >
                    {[current.location, current.type, current.salary]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>

                  <div
                    style={{
                      height: 1,
                      backgroundColor: divider,
                      marginBottom: "0.875rem",
                    }}
                  />

                  {/* Description */}
                  <p
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontSize: "0.84rem",
                      color: dark ? "#A8A49E" : "#4B5563",
                      lineHeight: 1.7,
                      marginBottom: "0.875rem",
                    }}
                  >
                    {current.description ?? ""}
                  </p>

                  {/* Requirements */}
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "0.375rem",
                      marginBottom: "0.875rem",
                    }}
                  >
                    {(current.requirements ?? []).map((req, i) => (
                      <span
                        key={i}
                        style={{
                          backgroundColor: pillBg,
                          borderRadius: 999,
                          padding: "0.2rem 0.65rem",
                          fontFamily: "var(--font-dm-mono), monospace",
                          fontSize: "0.64rem",
                          color: muted,
                          letterSpacing: "0.02em",
                        }}
                      >
                        {req}
                      </span>
                    ))}
                  </div>

                  {/* Fit score */}
                  <div
                    style={{
                      borderTop: `1px solid ${divider}`,
                      paddingTop: "0.75rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        marginBottom: "0.4rem",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-dm-mono), monospace",
                          fontSize: "0.68rem",
                          color: fitColor(current.fitScore ?? 0),
                          letterSpacing: "0.05em",
                          fontWeight: 500,
                        }}
                      >
                        Fit {current.fitScore ?? "?"}/5
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: 3,
                          backgroundColor: dark ? "#1A2030" : "#F0F0EE",
                          borderRadius: 2,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${((current.fitScore ?? 0) / 5) * 100}%`,
                            backgroundColor: fitColor(current.fitScore ?? 0),
                            borderRadius: 2,
                            transition: "width 0.4s ease",
                          }}
                        />
                      </div>
                    </div>
                    <p
                      style={{
                        fontFamily: "Georgia, serif",
                        fontStyle: "italic",
                        fontSize: "0.78rem",
                        color: muted,
                        lineHeight: 1.5,
                      }}
                    >
                      {current.fitReason ?? ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* Parsing next indicator */}
              {parsing && (
                <p
                  style={{
                    fontFamily: "var(--font-dm-mono), monospace",
                    fontSize: "0.63rem",
                    color: dark ? "#2D3748" : "#C4C4C2",
                    letterSpacing: "0.08em",
                    marginTop: "0.625rem",
                    textAlign: "center",
                  }}
                >
                  + parsing next...
                </p>
              )}
            </>
          )}
        </div>

        {/* ── Actions ── */}
        {queue.length > 0 && (
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.625rem",
              padding: "1rem 1.5rem 1.75rem",
              borderTop: `1px solid ${divider}`,
            }}
          >
            <div style={{ display: "flex", gap: "3.5rem" }}>
              <button
                onClick={handleSkip}
                aria-label="Skip"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  border: `1.5px solid ${dark ? "#374151" : "#E5E5E3"}`,
                  backgroundColor: "transparent",
                  color: "#EF4444",
                  fontSize: "1.1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transition: "border-color 0.15s",
                }}
              >
                ✕
              </button>
              <button
                onClick={handleAdd}
                aria-label="Add to board"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  border: "1.5px solid #10B981",
                  backgroundColor: "transparent",
                  color: "#10B981",
                  fontSize: "1.1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transition: "opacity 0.15s",
                }}
              >
                ✓
              </button>
            </div>
            <p
              style={{
                fontFamily: "var(--font-dm-mono), monospace",
                fontSize: "0.57rem",
                color: dark ? "#2D3748" : "#C4C4C2",
                letterSpacing: "0.08em",
              }}
            >
              ← skip · → add
            </p>
          </div>
        )}
      </div>
    </>
  );
}
