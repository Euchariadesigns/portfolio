"use client";

import type { CSSProperties } from "react";
import { build, CloseUp, count, cq, pc, Phone, pos, usePlay } from "./flow-engine";
import type { At, Base, Screen, Script } from "./flow-engine";
import "./ejara-flow.css";

/*
  Goal Savings, Savings Box and Bond (Ejara), playing by themselves like
  screen recordings, as Margin's and Group Savings' do. Each is built from
  Eucharia's own images (public/case/<project>/flow), with the moving parts
  taken off and drawn on top: titles typed, bars filling, sheets rising,
  the date wheel turning, coins dropping, flags and rates arriving.

  Close-ups (her images as they were, not in a phone) place their moving
  parts in her image's pixels; phones are in iPhone points (375 x 812).
*/

export type EjaraFlowId = "gl-hero" | "gl-edit" | "gl-break" | "gl-flex" | "box-intro" | "box-flow" | "bond-cards" | "bond-flow";

type S = Base & {
  stack: string[];
  pct: number;
  typed: number;
  caret: boolean;
  sheet: boolean;
  pop: boolean;
  wobble: boolean;
  /** The date wheel: month, day and year, as positions in their lists. */
  wheel: [number, number, number];
  confirm: boolean;
  /** The coins: resting (0), the small one dropped (1), the big one at the slot (2), dropped (3). */
  coin: number;
  /** Flags shown so far, and how far the rates have counted (0 to 1). */
  flags: number;
  rates: number;
};

const BASE: S = {
  stack: [],
  tap: null,
  pct: 0,
  typed: 0,
  caret: false,
  sheet: false,
  pop: false,
  wobble: false,
  wheel: [0, 0, 0],
  confirm: false,
  coin: 0,
  flags: 0,
  rates: 0,
  fade: false,
  still: false,
};

const GL = "/case/goal-savings/";
const BX = "/case/savings-box/flow/";
const BD = "/case/bond/flow/";

// The date wheel: her September 17, 2021, turned to March 27, 2025.
const MONTHS = ["September", "October", "November", "December", "January", "February", "March", "April", "May"];
const DAYS = Array.from({ length: 16 }, (_, i) => String(17 + i));
const YEARS = ["2021", "2022", "2023", "2024", "2025", "2026", "2027"];
const WHEEL_TO: [number, number, number] = [6, 10, 4];

const TITLE = "For school";

const START: Record<EjaraFlowId, S> = {
  "gl-hero": BASE,
  "gl-edit": BASE,
  "gl-break": BASE,
  "gl-flex": BASE,
  "box-intro": BASE,
  "box-flow": { ...BASE, stack: ["box"] },
  "bond-cards": BASE,
  "bond-flow": { ...BASE, stack: ["list", "intro"] },
};

// With reduced motion: each one's finished moment, held.
const POSTER: Record<EjaraFlowId, S> = {
  "gl-hero": { ...BASE, pct: 13, still: true },
  "gl-edit": { ...BASE, sheet: true, typed: TITLE.length, still: true },
  "gl-break": { ...BASE, sheet: true, still: true },
  "gl-flex": { ...BASE, pct: 100, pop: true, sheet: true, wheel: WHEEL_TO, confirm: true, still: true },
  "box-intro": { ...BASE, still: true },
  "box-flow": { ...BASE, stack: ["box"], still: true },
  "bond-cards": { ...BASE, flags: 3, rates: 1, still: true },
  "bond-flow": { ...BASE, stack: ["list", "about", "detail"], pct: 100, still: true },
};

const open = (id: string) => (s: S) => ({ ...s, stack: [...s.stack, id] });
const close = (s: S) => ({ ...s, stack: s.stack.slice(0, -1) });

// The wheel turning with a flick: fast, then settling, each column its own distance.
function turn(at: At<S>, to: [number, number, number], ms = 1300) {
  const n = 28;
  for (let i = 1; i <= n; i++) {
    const k = 1 - Math.pow(1 - i / n, 3);
    at(i === 1 ? 0 : ms / n, (s) => ({ ...s, wheel: [to[0] * k, to[1] * k, to[2] * k] }));
  }
}

const SCRIPTS: Record<EjaraFlowId, Script<S>> = {
  // Goal details: the bar fills to what's saved (13%), then Save.
  "gl-hero": build<S>((at, tap) => {
    count(at, 0, 13, 1, 70, (s, v) => ({ ...s, pct: v }), 700);
    tap(900, [540, 1157]);
    at(2600, (s) => ({ ...s, fade: true }));
  }),

  // Edit goal details: the sheet rises, the title is typed, Change is tapped.
  "gl-edit": build<S>((at, tap) => {
    at(500, (s) => ({ ...s, sheet: true }));
    tap(1100, [623, 392]);
    at(200, (s) => ({ ...s, caret: true }));
    count(at, 0, TITLE.length, 1, 90, (s, v) => ({ ...s, typed: v }), 380);
    at(600, (s) => ({ ...s, caret: false }));
    tap(400, [866, 565]);
    at(1700, (s) => ({ ...s, sheet: false }));
    at(900, (s) => ({ ...s, fade: true }));
  }),

  // Are you giving up now? The face worries; No, cancel.
  "gl-break": build<S>((at, tap) => {
    at(500, (s) => ({ ...s, sheet: true }));
    at(700, (s) => ({ ...s, wobble: true }));
    tap(1700, [433, 809]);
    at(260, (s) => ({ ...s, sheet: false, wobble: false }));
    at(1300, (s) => ({ ...s, fade: true }));
  }),

  // Increase the amount, or extend the date.
  "gl-flex": build<S>((at, tap) => {
    count(at, 0, 100, 5, 45, (s, v) => ({ ...s, pct: v }), 600);
    at(500, (s) => ({ ...s, pop: true }));
    tap(900, [443, 20]);
    tap(1300, [1131, 756]);
    at(260, (s) => ({ ...s, sheet: true }));
    at(900, (s) => s);
    turn(at, WHEEL_TO);
    at(350, (s) => ({ ...s, confirm: true }));
    tap(700, [1689, 749]);
    at(320, (s) => ({ ...s, sheet: false }));
    at(1500, (s) => ({ ...s, fade: true }));
  }),

  // Savings box: the small coin drops in, then the big one.
  "box-intro": build<S>((at) => {
    at(900, (s) => ({ ...s, coin: 1 }));
    at(700, (s) => ({ ...s, coin: 2 }));
    at(700, (s) => ({ ...s, coin: 3 }));
    at(1600, (s) => ({ ...s, fade: true }));
  }),

  // Savings box: the cash bonus, back, then the free withdrawal.
  "box-flow": build<S>((at, tap) => {
    tap(1500, [321.6, 362.9]);
    at(240, open("bonus"));
    tap(2300, [31.5, 57.4]);
    at(240, close);
    tap(1300, [260, 244.7]);
    at(240, (s) => ({ ...s, sheet: true }));
    tap(2300, [275.8, 760.7]);
    at(260, (s) => ({ ...s, sheet: false }));
    at(1600, (s) => ({ ...s, fade: true }));
  }),

  // Bonds: the flags arrive, back to front, and the rates count up.
  "bond-cards": build<S>((at) => {
    at(500, (s) => ({ ...s, flags: 1 }));
    at(260, (s) => ({ ...s, flags: 2 }));
    at(260, (s) => ({ ...s, flags: 3 }));
    count(at, 0, 1, 1 / 13, 55, (s, v) => ({ ...s, rates: v }), 300);
    at(2600, (s) => ({ ...s, fade: true }));
  }),

  // Bonds: the intro, the list, About OTA Cameroun, your investment.
  "bond-flow": build<S>((at, tap) => {
    tap(1700, [186.6, 753.8]);
    at(240, close);
    tap(1500, [187.5, 193.6]);
    at(240, open("about"));
    tap(2200, [187.5, 740.9]);
    at(240, open("detail"));
    at(500, (s) => ({ ...s, pct: 100 }));
    tap(1700, [187.5, 394.9]);
    at(1500, (s) => ({ ...s, fade: true }));
  }),
};

const SCREENS: Record<"box-flow" | "bond-flow", Screen[]> = {
  "box-flow": [
    { id: "box", src: "box", enter: "base" },
    { id: "bonus", src: "bonus", enter: "push" },
  ],
  "bond-flow": [
    { id: "list", src: "list", enter: "base" },
    { id: "intro", src: "intro", enter: "modal" },
    { id: "about", src: "about", enter: "push" },
    { id: "detail", src: "detail", enter: "push" },
  ],
};

export default function EjaraFlow({ flow, label, hero = false }: { flow: EjaraFlowId; label: string; hero?: boolean }) {
  const { s, boxRef } = usePlay(START[flow], POSTER[flow], SCRIPTS[flow]);
  // Close-ups at the top of a case study keep the still image's size (560 tall at most).
  const tall = hero ? 560 : undefined;

  switch (flow) {
    case "gl-hero": {
      const W = 1201,
        H = 2488;
      return (
        <CloseUp s={s} w={W} h={H} label={label} boxRef={boxRef} max={W} tall={tall}>
          <img className="ej-fill" src={`${GL}hero-phone.webp`} alt="" draggable={false} />
          <span className="ej-bar" style={{ ...pc(W, H, 240, 716, 741, 32), "--track": "#f2f4f5", "--c": "#1eb1ef", "--knob": "#fff", "--f": (s.pct / 13) * 0.199, "--in-x": "0.54%", "--in-y": "12.5%" } as CSSProperties}>
            <i />
          </span>
          <span className="ej-text ej-pct" style={{ ...pc(W, H, 966, 914, 82, 42), background: "#feece7", color: "#df3d45", fontSize: cq(W, 31) }}>
            {s.pct}%
          </span>
        </CloseUp>
      );
    }

    case "gl-edit": {
      const W = 1216,
        H = 1000;
      return (
        <CloseUp s={s} w={W} h={H} label={label} boxRef={boxRef} bg="#eaf2eb">
          <div className={`ej-sheet${s.sheet ? " is-up" : ""}`} style={pc(W, H, 248, 80, 749, 920)}>
            <img className="ej-fill" src={`${GL}flow/edit-sheet.webp`} alt="" draggable={false} />
            <span className="ej-type" style={{ left: `${(65 / 749) * 100}%`, top: `${(311.5 / 920) * 100}%`, fontSize: cq(W, 30) }}>
              {TITLE.slice(0, s.typed)}
              <i className={`gsf-caret${s.caret ? " is-on" : ""}`} />
            </span>
          </div>
        </CloseUp>
      );
    }

    case "gl-break": {
      const W = 1216,
        H = 1000;
      return (
        <CloseUp s={s} w={W} h={H} label={label} boxRef={boxRef} bg="#e0ebfe">
          <div className={`ej-sheet ej-sheet--float${s.sheet ? " is-up" : ""}`} style={pc(W, H, 233, 80, 749, 841)}>
            <img className="ej-fill" src={`${GL}flow/break-sheet.webp`} alt="" draggable={false} />
            <img className={`ej-face${s.wobble ? " is-worried" : ""}`} src={`${GL}flow/break-face.webp`} alt="" draggable={false} style={pc(749, 841, 230, 135, 292, 292)} />
          </div>
        </CloseUp>
      );
    }

    case "gl-flex": {
      const W = 2000,
        H = 860;
      const sh = (x: number, y: number, w?: number, h?: number) => pc(583, 635, x - 1398, y - 209, w, h);
      return (
        <CloseUp s={s} w={W} h={H} label={label} boxRef={boxRef} max={900}>
          <img className="ej-fill" src={`${GL}flow/flex-base.webp`} alt="" draggable={false} />
          {/* Left: "Woohoo! You've hit the target amount!" */}
          <img className={`ej-abs ej-pop${s.pop ? " is-on" : ""}`} src={`${GL}flow/flex-banner.webp`} alt="" draggable={false} style={pc(W, H, 44, 472, 549, 119)} />
          {/* Middle: the bar and its percentage. */}
          <span className="ej-bar" style={{ ...pc(W, H, 782, 519, 439, 22), "--track": "#ebe6f5", "--c": "#480ca9", "--knob": "#f9efff", "--f": s.pct / 100, "--in-x": "0.91%", "--in-y": "18.2%" } as CSSProperties}>
            <i />
          </span>
          <span className="ej-text ej-pct" style={{ ...pc(W, H, 1176, 610, 64, 27), background: "#eafff6", color: "#12a466", fontSize: cq(W, 22) }}>
            {s.pct}%
          </span>
          {/* Right: Extend target date, rising over the dimmed screen. */}
          <div className={`ej-sheet${s.sheet ? " is-up" : ""}`} style={pc(W, H, 1398, 209, 583, 635)}>
            <img className="ej-fill" src={`${GL}flow/flex-sheet.webp`} alt="" draggable={false} />
            <span className="ej-band" style={sh(1398, 392, 583, 70)} />
            {/* The wheel shows between y 300 and 640 of her image. */}
            <div className="ej-wheel" style={sh(1398, 300, 583, 340)}>
              <Wheel items={MONTHS} at={s.wheel[0]} x={((1433 - 1398) / 583) * 100} align="left" W={W} />
              <Wheel items={DAYS} at={s.wheel[1]} x={((1742 - 1398) / 583) * 100} W={W} />
              <Wheel items={YEARS} at={s.wheel[2]} x={((1894 - 1398) / 583) * 100} W={W} />
            </div>
            <span className={`ej-text ej-confirm${s.confirm ? " is-on" : ""}`} style={{ ...sh(1418, 705, 543, 88), fontSize: cq(W, 26) }}>
              Confirm
            </span>
          </div>
        </CloseUp>
      );
    }

    case "box-intro": {
      const W = 798,
        H = 1140;
      return (
        <CloseUp s={s} w={W} h={H} label={label} boxRef={boxRef} max={W} tall={tall}>
          <img className="ej-fill" src={`${BX}intro-base.webp`} alt="" draggable={false} />
          {/* Everything above the slot: a coin passing it goes into the box. */}
          <div className="ej-slot" style={pc(W, H, 0, 0, W, 469)}>
            <img className="ej-coin ej-coin--small" data-c={s.coin} src={`${BX}coin-small.webp`} alt="" draggable={false} style={pc(W, 469, 345, 382, 92, 84)} />
            <img className="ej-coin ej-coin--big" data-c={s.coin} src={`${BX}coin-big.webp`} alt="" draggable={false} style={pc(W, 469, 344, 229, 114, 136)} />
          </div>
        </CloseUp>
      );
    }

    case "bond-cards": {
      const W = 1362,
        H = 736;
      const flags: [string, number, number][] = [
        ["gabon", 104.5, 111.5],
        ["tchad", 324.5, 263.5],
        ["cameroun", 591.5, 409.5],
      ];
      const rates: [number, number, number][] = [
        [5, 100, 296],
        [4.5, 320, 450],
        [6.5, 588, 594],
      ];
      const shown = (v: number) => {
        const r = Math.round(v * 2) / 2;
        return `${Number.isInteger(r) ? r : r.toFixed(1)}%`;
      };
      return (
        <CloseUp s={s} w={W} h={H} label={label} boxRef={boxRef} max={W} tall={tall}>
          <img className="ej-fill" src={`${BD}cards-base.webp`} alt="" draggable={false} />
          {flags.map(([name, cx, cy], i) => (
            <img key={name} className={`ej-abs ej-flag${s.flags > i ? " is-on" : ""}`} src={`${BD}flag-${name}.webp`} alt="" draggable={false} style={pc(W, H, Math.round(cx - 50), Math.round(cy - 50), 100, 100)} />
          ))}
          {rates.map(([to, x, y]) => (
            <span key={to} className="ej-text ej-rate" style={{ ...pc(W, H, x, y, 112, 40), fontSize: cq(W, 37) }}>
              {shown(to * s.rates)}
            </span>
          ))}
        </CloseUp>
      );
    }

    case "box-flow":
      return (
        <Phone
          s={s}
          stack={s.stack}
          screens={SCREENS["box-flow"]}
          dir={BX}
          label={label}
          boxRef={boxRef}
          overlay={(id) =>
            id === "box" && (
              <>
                <span className={`ej-dim${s.sheet ? " is-on" : ""}`} />
                <img className={`gsf-abs gsf-sheet${s.sheet ? " is-up" : ""}`} src={`${BX}withdraw-sheet.webp`} alt="" style={pos(0, 371.8, 375, 440.2)} draggable={false} />
              </>
            )
          }
        />
      );

    case "bond-flow":
      return (
        <Phone
          s={s}
          stack={s.stack}
          screens={SCREENS["bond-flow"]}
          dir={BD}
          label={label}
          boxRef={boxRef}
          overlay={(id) =>
            id === "detail" && (
              <span className="gsf-abs gsf-bar" style={{ ...pos(30, 317.8, 318.5, 12), "--c": "#00181e", "--f": (s.pct / 100) * 0.196 } as CSSProperties}>
                <i />
              </span>
            )
          }
        />
      );
  }
}

// One column of the date wheel, drawn like iOS's: rows bend away from the
// middle (the selected one), shrinking and fading. `at` is the selected
// position, between rows while it turns.
function Wheel({ items, at, x, align = "center", W }: { items: string[]; at: number; x: number; align?: "left" | "center"; W: number }) {
  const th = (23.9 * Math.PI) / 180;
  // In % of the wheel's window (y 300 to 640 on her image): the middle row at 421.
  const cy = ((421 - 300) / 340) * 100;
  const R = (158 / 340) * 100;
  return (
    <>
      {items.map((t, i) => {
        const d = i - at;
        const a = d * th;
        if (Math.abs(a) > (80 * Math.PI) / 180) return null;
        return (
          <span
            key={t}
            className={`ej-row${Math.abs(d) < 0.5 ? " is-sel" : ""}`}
            style={{
              left: `${x}%`,
              top: `${cy + R * Math.sin(a)}%`,
              fontSize: cq(W, 46),
              opacity: Math.max(0, 1 - Math.abs(d) * 0.24),
              transform: `translate(${align === "center" ? "-50%" : "0"}, -50%) scaleY(${Math.cos(a).toFixed(3)})`,
            }}
          >
            {t}
          </span>
        );
      })}
    </>
  );
}
