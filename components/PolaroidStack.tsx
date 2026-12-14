"use client";

import { useRef, useState } from "react";
import Image from "next/image";

// Top of the stack first. rot = resting tilt in degrees.
const PHOTOS = [
  { src: "/static/images/profile.webp", caption: "Hi, I'm Sung 👋", rot: -3 },
  {
    src: "/static/images/prof-1.webp",
    caption: "CHI 2026 · Barcelona",
    rot: 4,
  },
  {
    src: "/static/images/unprof-1.webp",
    caption: "Casa Milà · Barcelona",
    rot: -5,
  },
  {
    src: "/static/images/prof-2.webp",
    caption: "Graduation · Virginia Tech",
    rot: 2,
  },
  { src: "/static/images/unprof-2.webp", caption: "Go Hokies!", rot: -2 },
  {
    src: "/static/images/prof-3.webp",
    caption: "IEEE VIS 2026 · Boston",
    rot: 5,
  },
  {
    src: "/static/images/unprof-4.webp",
    caption: "CSCW 2025 · Bergen, Norway",
    rot: -4,
  },
  {
    src: "/static/images/unprof-3.webp",
    caption: "Rockefeller Center · NYC",
    rot: 3,
  },
  {
    src: "/static/images/unprof-5.webp",
    caption: "Monkey Forest · Bali",
    rot: -3,
  },
];

const FLING = 50; // px of drag before release throws the card

export default function PolaroidStack({ className }: { className?: string }) {
  const [order, setOrder] = useState(PHOTOS.map((_, i) => i));
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [leaving, setLeaving] = useState(false);
  const [hover, setHover] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const dragging = start.current !== null;

  // Throw the top card away. Pressing the empty spot restacks everything.
  const next = (dx: number, dy: number) => {
    if (leaving) return;
    if (order.length === 0) {
      setOrder(PHOTOS.map((_, i) => i)); // gone cards drop back in
      return;
    }
    const len = Math.hypot(dx, dy) || 1;
    const out = (box.current?.offsetWidth ?? 224) * 0.95;
    setDrag({ x: (dx / len) * out, y: (dy / len) * out * 0.3 });
    setLeaving(true);
    setTimeout(() => {
      setOrder((o) => o.slice(1));
      setDrag({ x: 0, y: 0 });
      setLeaving(false);
    }, 220);
  };

  const onDown = (e: React.PointerEvent) => {
    if (leaving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onMove = (e: React.PointerEvent) => {
    if (start.current)
      setDrag({
        x: e.clientX - start.current.x,
        y: e.clientY - start.current.y,
      });
  };
  const onUp = () => {
    if (!start.current) return;
    start.current = null;
    const d = Math.hypot(drag.x, drag.y);
    if (d < 5) next(1, 0);
    else if (d > FLING) next(drag.x, drag.y);
    else setDrag({ x: 0, y: 0 }); // weak drag: snap back
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={
        order.length
          ? `Photo: ${PHOTOS[order[0]].caption}. Press to remove it and see the next one.`
          : "All photos removed. Press to restack them."
      }
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          next(1, 0);
        }
      }}
      ref={box}
      // Empty pile: cards ignore pointers, so the click lands here.
      onClick={() => order.length === 0 && next(0, 0)}
      // Mouse only: touch has no hover, and a synthetic hover would stick.
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className={`relative cursor-grab touch-none select-none active:cursor-grabbing ${className}`}
    >
      {/* Render in fixed DOM order and stack via z-index only: reordering DOM
          nodes would cancel the in-flight CSS transition of the tucked card. */}
      {PHOTOS.map((p, idx) => {
        const pos = order.indexOf(idx);
        const top = pos === 0;
        const gone = pos === -1;
        // Hover hint: top card lifts, the next one fans out so its edge peeks.
        const lift = hover && !leaving && !dragging;
        const transform = gone
          ? `rotate(${p.rot}deg) scale(1.15)` // reset drops in from slightly above
          : top
            ? lift
              ? `translate(-4px, -8px) rotate(${p.rot - 3}deg) scale(1.03)`
              : `translate(${drag.x}px, ${drag.y}px) rotate(${p.rot + drag.x / 12}deg)`
            : pos === 1 && lift
              ? `translate(8px, 2px) rotate(${p.rot + 4}deg)`
              : `rotate(${p.rot}deg)`;
        return (
          <figure
            key={p.src}
            onPointerDown={top ? onDown : undefined}
            onPointerMove={top ? onMove : undefined}
            onPointerUp={top ? onUp : undefined}
            onPointerCancel={top ? onUp : undefined}
            style={{
              transform,
              zIndex: gone ? 0 : PHOTOS.length - pos,
              opacity: gone || (top && leaving) ? 0 : 1,
              pointerEvents: gone ? "none" : undefined,
            }}
            className={`absolute inset-0 bg-white p-1.5 pb-6 shadow-md ring-1 ring-black/5 md:p-2.5 md:pb-10 ${
              dragging && top
                ? ""
                : "transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"
            }`}
          >
            <div className="relative h-full w-full bg-gray-100">
              <Image
                src={p.src}
                alt={top ? p.caption : ""}
                fill
                sizes="(min-width: 768px) 224px, 112px"
                priority={idx === 0}
                draggable={false}
                className="object-cover"
              />
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 flex h-6 items-center justify-center px-1 text-center text-[9px] leading-tight text-gray-500 md:h-10 md:px-2 md:text-[13px]">
              {p.caption}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
