import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * ✅ Floating Home Button (Global)
 * - Always visible (no scroll condition)
 * - Draggable: cursor se jaha move karo waha move ho jayega
 * - Click (without drag) -> navigate("/") + top scroll
 * - Position saved in localStorage
 */
export default function FloatingHomeButton() {
  const navigate = useNavigate();

  const btnRef = useRef(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });

  // default bottom-right
  const [pos, setPos] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("homeFloatPos"));
      if (saved && typeof saved.x === "number" && typeof saved.y === "number") return saved;
    } catch {}
    return { x: null, y: null }; // null -> we'll set after mount
  });

  // set initial position once we know viewport + button size
  useEffect(() => {
    const setDefault = () => {
      const el = btnRef.current;
      if (!el) return;

      const bw = el.offsetWidth || 52;
      const bh = el.offsetHeight || 52;

      const x = pos.x ?? Math.max(14, window.innerWidth - bw - 18);
      const y = pos.y ?? Math.max(14, window.innerHeight - bh - 18);

      const clamped = clampToViewport({ x, y }, bw, bh);
      setPos(clamped);
      localStorage.setItem("homeFloatPos", JSON.stringify(clamped));
    };

    // run once after paint
    const t = setTimeout(setDefault, 0);

    const onResize = () => {
      const el = btnRef.current;
      if (!el) return;
      const bw = el.offsetWidth || 52;
      const bh = el.offsetHeight || 52;
      setPos((p) => {
        const next = clampToViewport(p, bw, bh);
        localStorage.setItem("homeFloatPos", JSON.stringify(next));
        return next;
      });
    };

    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line
  }, []);

  const clampToViewport = (p, bw, bh) => {
    const maxX = Math.max(0, window.innerWidth - bw - 6);
    const maxY = Math.max(0, window.innerHeight - bh - 6);
    return {
      x: Math.min(Math.max(6, p.x ?? 6), maxX),
      y: Math.min(Math.max(6, p.y ?? 6), maxY),
    };
  };

  const onPointerDown = (e) => {
    const el = btnRef.current;
    if (!el) return;

    draggingRef.current = true;
    movedRef.current = false;

    // capture pointer so it keeps dragging even if cursor goes fast
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}

    const rect = el.getBoundingClientRect();
    offsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current) return;

    const el = btnRef.current;
    if (!el) return;

    const bw = el.offsetWidth || 52;
    const bh = el.offsetHeight || 52;

    const next = clampToViewport(
      {
        x: e.clientX - offsetRef.current.x,
        y: e.clientY - offsetRef.current.y,
      },
      bw,
      bh
    );

    // if moved a bit -> treat as drag (to prevent click)
    if (!movedRef.current) {
      const dx = Math.abs((pos.x ?? 0) - next.x);
      const dy = Math.abs((pos.y ?? 0) - next.y);
      if (dx > 3 || dy > 3) movedRef.current = true;
    }

    setPos(next);
  };

  const onPointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    const el = btnRef.current;
    if (el) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {}
    }

    // save final position
    localStorage.setItem("homeFloatPos", JSON.stringify(pos));
  };

  const goHomeTop = () => {
    // drag hua to click ignore
    if (movedRef.current) return;

    navigate("/");

    // ensure top after route change
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    });
  };

  // if initial pos not ready yet, don't render weirdly (optional)
  const left = pos.x ?? 0;
  const top = pos.y ?? 0;

  return (
    <>
      <style>{`
        .homeFloatBtn{
          position: fixed;
          z-index: 9999;
          width: 52px;
          height: 52px;
          border-radius: 999px;
          border: none;
          background: #111;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 12px 28px rgba(0,0,0,0.22);
          transition: transform .18s ease, box-shadow .18s ease;
          animation: homePulse 1.6s ease-in-out infinite;
          touch-action: none; /* important for drag on mobile */
          user-select: none;
        }
        .homeFloatBtn:hover{
          transform: translateY(-3px) scale(1.03);
          box-shadow: 0 18px 40px rgba(0,0,0,0.28);
          animation: none;
        }
        .homeFloatBtn:active{ transform: translateY(-1px) scale(0.98); }

        @keyframes homePulse{
          0%,100%{ transform: translateY(0) scale(1); }
          50%{ transform: translateY(-2px) scale(1.04); }
        }

        .homeTip{
          position: fixed;
          z-index: 9999;
          background: rgba(0,0,0,0.82);
          color: #fff;
          padding: 6px 10px;
          border-radius: 10px;
          font-size: 12px;
          opacity: 0;
          transform: translateX(8px);
          transition: .2s ease;
          pointer-events: none;
          white-space: nowrap;
        }
        .homeFloatWrap:hover .homeTip{
          opacity: 1;
          transform: translateX(0);
        }

        @media (max-width: 576px){
          .homeFloatBtn{ width: 50px; height: 50px; }
          .homeTip{ display:none; }
        }
      `}</style>

      <div className="homeFloatWrap">
        {/* tooltip position follows button */}
        <div
          className="homeTip"
          style={{
            left: Math.max(6, left - 78),
            top: top + 10,
          }}
        >
          Home
        </div>

        <button
          ref={btnRef}
          className="homeFloatBtn"
          type="button"
          style={{ left, top }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={goHomeTop}
          aria-label="Go to home"
          title="Go Home"
        >
          <i className="bi bi-house-door-fill fs-5" />
        </button>
      </div>
    </>
  );
}
