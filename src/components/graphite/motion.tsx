"use client";
import { useRef, useContext, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Field, Motion } from "./grain";
import { create } from "zustand";

type Flight = { from: DOMRect; to: DOMRect; target: Element };
const useFlight = create<{ flight?: Flight }>(() => ({}));
export function send(from: DOMRect, target: Element) {
  if (target.closest(".still")) return;
  useFlight.setState({
    flight: { from, to: target.getBoundingClientRect(), target },
  });
}

export function FlightLayer() {
  const flight = useFlight((s) => s.flight),
    phase = useRef(0),
    root = useRef<HTMLDivElement>(null),
    { still } = useContext(Motion);
  useGSAP(
    () => {
      if (!flight || still) return;
      const target = flight.target;
      phase.current = 0;
      const pulse =
        target instanceof SVGElement ? target.closest(".dial") : target;
      gsap
        .timeline({
          onComplete: () => useFlight.setState({ flight: undefined }),
        })
        .to(phase, { current: 1, ease: "power2.inOut", duration: 0.85 })
        .call(() => pulse?.classList.add("pu0"), [], 0.74)
        .call(() => pulse?.classList.remove("pu0"), [], 1.44);
      return () => pulse?.classList.remove("pu0");
    },
    { scope: root, dependencies: [flight, still], revertOnUpdate: true },
  );
  if (!flight || still) return null;
  const { from, to } = flight,
    x = from.left + from.width / 2,
    y = from.top + from.height / 2,
    dx = to.left + to.width / 2 - x,
    dy = to.top + Math.min(to.height / 2, 48) - y;
  return (
    <div
      ref={root}
      aria-hidden
      style={{ position: "fixed", inset: 0, zIndex: 88, pointerEvents: "none" }}
    >
      <Field
        n={700}
        k={45}
        part={0}
        generate={(i, a, b, c, w, h, t, o) => {
          const p = phase.current ** (0.8 + a * 0.55),
            span = 4 * p * (1 - p);
          o.x = x + p * dx + (b - 0.5) * (14 + 28 * span);
          o.y = y + p * dy - 60 * span + (c - 0.5) * (10 + 32 * span);
          o.b = span * (0.45 + 0.55 * a);
        }}
      />
    </div>
  );
}

// Each workspace edit compares the rendered positions of surviving records.
export function useRecordMotion(
  root: RefObject<HTMLDivElement | null>,
  data: unknown,
  scene: string,
  still: boolean,
) {
  const previous = useRef(new Map<string, DOMRect>()),
    last = useRef("");
  useGSAP(
    () => {
      const records =
          root.current!.querySelectorAll<HTMLElement>("[data-record]"),
        next = new Map<string, DOMRect>();
      if (still) return;
      for (const el of records)
        next.set(el.dataset.record!, el.getBoundingClientRect());
      for (const el of records) {
        const id = el.dataset.record!,
          rect = next.get(id)!;
        if (scene !== last.current) continue;
        const before = previous.current.get(id);
        if (before) {
          const x = before.x - rect.x,
            y = before.y - rect.y;
          if (Math.hypot(x, y) > 1)
            gsap.from(el, {
              x,
              y,
              duration: 0.48,
              ease: "answer",
              clearProps: "transform",
            });
        } else
          gsap.from(el, {
            opacity: 0,
            scale: 0.94,
            duration: 0.32,
            ease: "answer",
            clearProps: "opacity,transform",
          });
      }
      previous.current = next;
      last.current = scene;
    },
    { scope: root, dependencies: [data, scene, still], revertOnUpdate: true },
  );
}
