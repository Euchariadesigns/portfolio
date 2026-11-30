"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./group-flow.css";

/*
  What the case-study recordings share (GroupFlow, EjaraFlows): a script of
  timed changes that plays while the recording is on screen and starts again
  each time it comes back; a phone that moves between her screens the way
  iOS does; and the soft dot that shows each tap. With reduced motion, each
  recording holds its last moment instead.
*/

export type Tap = { x: number; y: number; k: number };
export type Base = { tap: Tap | null; fade: boolean; still: boolean };
export type Script<S> = { steps: [number, (s: S) => S][]; total: number };
export type At<S> = (dt: number, f: (s: S) => S) => void;
export type TapAt = (dt: number, p: readonly number[]) => void;

export function build<S extends Base>(fn: (at: At<S>, tap: TapAt) => void): Script<S> {
  const steps: [number, (s: S) => S][] = [];
  let t = 0;
  const at: At<S> = (dt, f) => {
    t += dt;
    steps.push([t, f]);
  };
  const tap: TapAt = (dt, [x, y]) => at(dt, (s) => ({ ...s, tap: { x, y, k: (s.tap?.k ?? 0) + 1 } }));
  fn(at, tap);
  return { steps, total: t + 520 };
}

/** Counts a number up in small steps (for percentages, amounts, a wheel). */
export function count<S extends Base>(at: At<S>, from: number, to: number, by: number, every: number, set: (s: S, v: number) => S, first = every) {
  const n = Math.round(Math.abs(to - from) / by);
  for (let i = 1; i <= n; i++) {
    const v = i === n ? to : from + Math.sign(to - from) * by * i;
    at(i === 1 ? first : every, (s) => set(s, v));
  }
}

/** Plays a script while its box is on screen, from `start`, and loops. */
export function usePlay<S extends Base>(start: S, poster: S, script: Script<S>) {
  const [s, set] = useState<S>(start);
  const [active, setActive] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const clear = () => timers.splice(0).forEach((id) => window.clearTimeout(id));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(poster);
      return clear;
    }
    if (!active) {
      set({ ...start, still: true });
      return clear;
    }
    const run = (delay: number) => {
      for (const [t, fn] of script.steps) later(delay + t, () => set(fn));
      later(delay + script.total, () => {
        set({ ...start, fade: true, still: true });
        later(60, () => set(start));
        run(600);
      });
    };
    set(start);
    run(500);
    return clear;
  }, [active, start, poster, script]);

  return { s, boxRef };
}

export const pos = (x: number, y: number, w?: number, h?: number): CSSProperties => ({ left: x, top: y, width: w, height: h });

export type Enter = "base" | "push" | "modal";
export type Screen = { id: string; src: string; enter: Enter };

/**
 * A phone showing her screens (375 x 812 points). `stack` is what's open,
 * the last on top: pushed screens come in from the right, sheets rise from
 * the bottom; closing one sends it back the way it came.
 */
export function Phone<S extends Base>({
  s,
  stack,
  screens,
  dir,
  label,
  boxRef,
  overlay,
}: {
  s: S;
  stack: string[];
  screens: Screen[];
  dir: string;
  label: string;
  boxRef: React.RefObject<HTMLDivElement | null>;
  overlay?: (id: string) => ReactNode;
}) {
  const top = stack[stack.length - 1];
  const place = (sc: Screen) => {
    const i = stack.indexOf(sc.id);
    if (sc.id === top) return "on";
    if (i >= 0) return screens.find((x) => x.id === stack[i + 1])?.enter === "modal" ? "behind" : "left";
    return sc.enter === "modal" ? "below" : "right";
  };
  return (
    <div className="gsf" ref={boxRef} role="img" aria-label={label}>
      <div className="gf-phone gsf-phone">
        <div className={`gsf-screen${s.fade ? " is-fading" : ""}${s.still ? " is-still" : ""}`}>
          <div className="gsf-world">
            {screens.map((sc, i) => (
              <section key={sc.id} className="gsf-scr" data-pos={place(sc)} data-enter={sc.enter} style={{ zIndex: i + 1 }}>
                <img className="gsf-img" src={`${dir}${sc.src}.webp`} alt="" draggable={false} />
                {overlay?.(sc.id)}
              </section>
            ))}
          </div>
          {/* No island: her screens were drawn for a phone without one. */}
          {s.tap && <span key={s.tap.k} className="gf-tap" style={{ left: s.tap.x, top: s.tap.y }} />}
        </div>
      </div>
    </div>
  );
}

/**
 * One of her close-ups (not in a phone), at its own shape, with the moving
 * parts placed in percent of the image (helpers: `pc`, `cq`). `max` caps its
 * width, `tall` its height, as the still image was.
 */
export function CloseUp<S extends Base>({
  s,
  w,
  h,
  label,
  boxRef,
  max = 560,
  tall,
  bg,
  children,
}: {
  s: S;
  w: number;
  h: number;
  label: string;
  boxRef: React.RefObject<HTMLDivElement | null>;
  max?: number;
  tall?: number;
  bg?: string;
  children: ReactNode;
}) {
  const width = tall ? `min(100%, ${max}px, calc(${tall}px * ${w} / ${h}))` : `min(100%, ${max}px)`;
  return (
    <div className="gsd-wrap" ref={boxRef} role="img" aria-label={label}>
      <div className={`gsd${s.fade ? " is-fading" : ""}${s.still ? " is-still" : ""}`} style={{ width, aspectRatio: `${w} / ${h}`, background: bg, borderRadius: bg ? 24 : undefined }}>
        <div className="gsd-world">{children}</div>
        {s.tap && <span key={s.tap.k} className="gf-tap" style={{ left: `${(s.tap.x / w) * 100}%`, top: `${(s.tap.y / h) * 100}%` }} />}
      </div>
    </div>
  );
}

/** A box on a close-up, from her image's pixels to percent. */
export const pc = (W: number, H: number, x: number, y: number, w?: number, h?: number): CSSProperties => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: w === undefined ? undefined : `${(w / W) * 100}%`,
  height: h === undefined ? undefined : `${(h / H) * 100}%`,
});

/** A size on a close-up (type, radius), from her image's pixels to its width. */
export const cq = (W: number, px: number) => `${(px / W) * 100}cqw`;
