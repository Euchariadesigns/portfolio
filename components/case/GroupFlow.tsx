"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./group-flow.css";

/*
  Group Goal Savings, playing by itself like a screen recording, the way
  Margin's case study does it (MarginFlow.tsx): a soft dot shows each tap,
  and screens move the way iOS moves them (pushed in from the right, or
  rising as a sheet). Built from Eucharia's own screens, cut out of her
  case study images (public/case/group-savings/flow), with the moving parts
  drawn on top: the name being typed, the progress bars, the invite sheet.

  Three flows, one per place in the case study:
  - gs-invite: the first attempt. A personal goal reaches 100%, and a
    banner asks you to invite members (her close-up, no phone).
  - gs-setup: groups first. Goals savings, the Group savings intro, naming
    the group, inviting members.
  - gs-together: one group, many goals. An invite to join, your groups,
    The Emeralds, and its two goals filling up.

  It plays while it is on screen and starts again each time it comes back.
*/

export type GroupFlowId = "gs-invite" | "gs-setup" | "gs-together";

const F = "/case/group-savings/flow/";
const NAME = "The Odili’s";

type Enter = "base" | "push" | "modal";
type Screen = { id: string; src: string; enter: Enter };

const SCREENS: Record<Exclude<GroupFlowId, "gs-invite">, Screen[]> = {
  "gs-setup": [
    { id: "goals", src: "setup-1", enter: "base" },
    { id: "intro", src: "setup-2", enter: "modal" },
    { id: "create", src: "setup-3", enter: "push" },
    { id: "invite", src: "setup-4", enter: "push" },
  ],
  "gs-together": [
    { id: "join", src: "join-home", enter: "base" },
    { id: "groups", src: "groups", enter: "push" },
    { id: "details", src: "details", enter: "push" },
    { id: "goals", src: "goals", enter: "push" },
  ],
};

// Where each tap lands, in iPhone points on her 375 x 812 screens.
const AT = {
  createGoal: [290.7, 448.8],
  agree: [187.5, 775.2],
  nameField: [187.5, 153.3],
  createGroup: [187.5, 754.6],
  inviteContact: [186.6, 690.4],
  join: [275.8, 759.4],
  emeralds: [90.3, 290.5],
  twoGoals: [264.1, 325.3],
  // The close-up (gs-invite) is in percent of her image instead.
  inviteBtn: [86.8, 88.9],
} as const;

type Tap = { x: number; y: number; k: number };

type S = {
  /** The screens that are open, the last one on top. */
  stack: string[];
  tap: Tap | null;
  /** Letters of the group's name typed so far, and whether the field has the caret. */
  typed: number;
  caret: boolean;
  /** The invite sheet is up. */
  sheet: boolean;
  /** The goals' progress (0 to 1 of what they've saved). */
  fill: number;
  /** The close-up: percent saved, and the invite banner. */
  pct: number;
  banner: boolean;
  fade: boolean;
  still: boolean;
};

const BASE: S = { stack: [], tap: null, typed: 0, caret: false, sheet: false, fill: 0, pct: 0, banner: false, fade: false, still: false };

const START: Record<GroupFlowId, S> = {
  "gs-invite": BASE,
  "gs-setup": { ...BASE, stack: ["goals"] },
  "gs-together": { ...BASE, stack: ["join"] },
};

// With reduced motion: each flow's last moment, held still.
const POSTER: Record<GroupFlowId, S> = {
  "gs-invite": { ...BASE, pct: 100, banner: true, still: true },
  "gs-setup": { ...BASE, stack: ["goals", "intro", "create"], typed: NAME.length, still: true },
  "gs-together": { ...BASE, stack: ["join", "groups", "details", "goals"], sheet: true, fill: 1, still: true },
};

type Step = [number, (s: S) => S];
type At = (dt: number, f: (s: S) => S) => void;
type TapAt = (dt: number, p: readonly number[]) => void;

function build(fn: (at: At, tap: TapAt) => void) {
  const steps: Step[] = [];
  let t = 0;
  const at: At = (dt, f) => {
    t += dt;
    steps.push([t, f]);
  };
  const tap: TapAt = (dt, [x, y]) => at(dt, (s) => ({ ...s, tap: { x, y, k: (s.tap?.k ?? 0) + 1 } }));
  fn(at, tap);
  return { steps, total: t + 520 };
}

const open = (id: string) => (s: S) => ({ ...s, stack: [...s.stack, id] });

const SCRIPTS: Record<GroupFlowId, ReturnType<typeof build>> = {
  // A personal goal fills to 100%, then the banner asks to invite members.
  "gs-invite": build((at, tap) => {
    for (let p = 4; p <= 100; p += 4) at(p === 4 ? 700 : 46, (s) => ({ ...s, pct: p }));
    at(650, (s) => ({ ...s, banner: true }));
    tap(1500, AT.inviteBtn);
    at(2000, (s) => ({ ...s, fade: true }));
  }),

  // Groups first: start a group goal, agree, name the group, invite.
  "gs-setup": build((at, tap) => {
    tap(1500, AT.createGoal);
    at(240, open("intro"));
    tap(2100, AT.agree);
    at(240, open("create"));
    tap(900, AT.nameField);
    at(200, (s) => ({ ...s, caret: true }));
    for (let i = 1; i <= NAME.length; i++) at(i === 1 ? 420 : 95, (s) => ({ ...s, typed: i }));
    at(700, (s) => ({ ...s, caret: false }));
    tap(300, AT.createGroup);
    at(240, open("invite"));
    tap(1700, AT.inviteContact);
    at(1500, (s) => ({ ...s, fade: true }));
  }),

  // One group, many goals: an invite, your groups, The Emeralds, its goals.
  "gs-together": build((at, tap) => {
    at(700, (s) => ({ ...s, sheet: true }));
    tap(2000, AT.join);
    at(240, open("groups"));
    tap(1600, AT.emeralds);
    at(240, open("details"));
    tap(1900, AT.twoGoals);
    at(240, open("goals"));
    at(600, (s) => ({ ...s, fill: 1 }));
    at(2600, (s) => ({ ...s, fade: true }));
  }),
};

/** Plays the flow's script while it is on screen, and again each time it comes back. */
function useFlow(flow: GroupFlowId) {
  const start = START[flow];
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
      set(POSTER[flow]);
      return clear;
    }
    if (!active) {
      set({ ...start, still: true });
      return clear;
    }
    const script = SCRIPTS[flow];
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
  }, [active, flow, start]);

  return { s, boxRef };
}

const pos = (x: number, y: number, w?: number, h?: number): CSSProperties => ({ left: x, top: y, width: w, height: h });

export default function GroupFlow({ flow, label }: { flow: GroupFlowId; label: string }) {
  return flow === "gs-invite" ? <InviteCloseUp label={label} /> : <Phone flow={flow} label={label} />;
}

function Phone({ flow, label }: { flow: Exclude<GroupFlowId, "gs-invite">; label: string }) {
  const { s, boxRef } = useFlow(flow);
  const screens = SCREENS[flow];
  const top = s.stack[s.stack.length - 1];

  // On top; covered (pushed aside, or under a sheet); or waiting to come in.
  const place = (sc: Screen) => {
    const i = s.stack.indexOf(sc.id);
    if (sc.id === top) return "on";
    if (i >= 0) return screens.find((x) => x.id === s.stack[i + 1])?.enter === "modal" ? "behind" : "left";
    return sc.enter === "modal" ? "below" : "right";
  };

  return (
    <div className="gsf" ref={boxRef} role="img" aria-label={label}>
      <div className="gf-phone gsf-phone">
        <div className={`gsf-screen${s.fade ? " is-fading" : ""}${s.still ? " is-still" : ""}`}>
          <div className="gsf-world">
            {screens.map((sc, i) => (
              <section key={sc.id} className="gsf-scr" data-pos={place(sc)} data-enter={sc.enter} style={{ zIndex: i + 1 }}>
                <img className="gsf-img" src={`${F}${sc.src}.webp`} alt="" draggable={false} />

                {/* Create a group: the name, typed. */}
                {sc.id === "create" && (
                  <span className="gsf-abs gsf-type" style={pos(30, 153.3)}>
                    {NAME.slice(0, s.typed)}
                    <i className={`gsf-caret${s.caret ? " is-on" : ""}`} />
                  </span>
                )}

                {/* The invite: a sheet rising over the home. */}
                {sc.id === "join" && <img className={`gsf-abs gsf-sheet${s.sheet ? " is-up" : ""}`} src={`${F}join-sheet.webp`} alt="" style={pos(0, 350, 375, 462)} draggable={false} />}

                {/* The Emeralds' goals: each bar fills to what's been saved (48%). */}
                {sc.id === "goals" &&
                  [
                    [300.4, "#1aafee"],
                    [473.2, "#b17cfe"],
                  ].map(([y, color]) => (
                    <span key={color} className="gsf-abs gsf-bar" style={{ ...pos(29, (y as number) - 1.5, 317, 12), "--c": color, "--f": s.fill * 0.484 } as CSSProperties}>
                      <i />
                    </span>
                  ))}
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

// The first attempt, as her close-up shows it: the goal screen, filling to
// 100%, and the banner that rises to invite members. Positions are percent
// of her 1288 x 1172 image.
function InviteCloseUp({ label }: { label: string }) {
  const { s, boxRef } = useFlow("gs-invite");
  return (
    <div className="gsd-wrap" ref={boxRef} role="img" aria-label={label}>
      <div className={`gsd${s.fade ? " is-fading" : ""}${s.still ? " is-still" : ""}`}>
        <div className="gsd-world">
          <img className="gsd-goal" src={`${F}invite-goal.webp`} alt="" draggable={false} />
          <span className="gsd-bar" style={{ "--p": s.pct / 100 } as CSSProperties}>
            <i />
          </span>
          <span className="gsd-pct">{s.pct}%</span>
          <img className={`gsd-banner${s.banner ? " is-up" : ""}`} src={`${F}invite-banner.webp`} alt="" draggable={false} />
        </div>
        {s.tap && <span key={s.tap.k} className="gf-tap" style={{ left: `${s.tap.x}%`, top: `${s.tap.y}%` }} />}
      </div>
    </div>
  );
}
