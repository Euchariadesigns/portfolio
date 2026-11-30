"use client";

import type { CSSProperties } from "react";
import { build, CloseUp, count, Phone, pos, usePlay } from "./flow-engine";
import type { Base, Screen } from "./flow-engine";

/*
  Group Goal Savings, playing by itself like a screen recording, the way
  Margin's case study does it: a soft dot shows each tap, and screens move
  the way iOS moves them. Built from Eucharia's own screens, cut out of her
  case study images (public/case/group-savings/flow), with the moving parts
  drawn on top: the name being typed, the progress bars, the invite sheet.

  - gs-invite: the first attempt. A personal goal reaches 100%, and a
    banner asks you to invite members (her close-up, no phone).
  - gs-setup: groups first. Goals savings, the Group savings intro, naming
    the group, inviting members.
  - gs-together: one group, many goals. An invite to join, your groups,
    The Emeralds, and its two goals filling up.
*/

export type GroupFlowId = "gs-invite" | "gs-setup" | "gs-together";

const F = "/case/group-savings/flow/";
const NAME = "The Odili’s";

const SCREENS: Record<"gs-setup" | "gs-together", Screen[]> = {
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

// Where each tap lands: iPhone points on her 375 x 812 screens; the close-up in its image's pixels.
const AT = {
  createGoal: [290.7, 448.8],
  agree: [187.5, 775.2],
  nameField: [187.5, 153.3],
  createGroup: [187.5, 754.6],
  inviteContact: [186.6, 690.4],
  join: [275.8, 759.4],
  emeralds: [90.3, 290.5],
  twoGoals: [264.1, 325.3],
  inviteBtn: [1118, 1042],
} as const;

type S = Base & {
  stack: string[];
  typed: number;
  caret: boolean;
  sheet: boolean;
  fill: number;
  pct: number;
  banner: boolean;
};

const BASE: S = { stack: [], tap: null, typed: 0, caret: false, sheet: false, fill: 0, pct: 0, banner: false, fade: false, still: false };

const START: Record<GroupFlowId, S> = {
  "gs-invite": BASE,
  "gs-setup": { ...BASE, stack: ["goals"] },
  "gs-together": { ...BASE, stack: ["join"] },
};

const POSTER: Record<GroupFlowId, S> = {
  "gs-invite": { ...BASE, pct: 100, banner: true, still: true },
  "gs-setup": { ...BASE, stack: ["goals", "intro", "create"], typed: NAME.length, still: true },
  "gs-together": { ...BASE, stack: ["join", "groups", "details", "goals"], sheet: true, fill: 1, still: true },
};

const open = (id: string) => (s: S) => ({ ...s, stack: [...s.stack, id] });

const SCRIPTS = {
  // A personal goal fills to 100%, then the banner asks to invite members.
  "gs-invite": build<S>((at, tap) => {
    count(at, 0, 100, 4, 46, (s, v) => ({ ...s, pct: v }), 700);
    at(650, (s) => ({ ...s, banner: true }));
    tap(1500, AT.inviteBtn);
    at(2000, (s) => ({ ...s, fade: true }));
  }),

  // Groups first: start a group goal, agree, name the group, invite.
  "gs-setup": build<S>((at, tap) => {
    tap(1500, AT.createGoal);
    at(240, open("intro"));
    tap(2100, AT.agree);
    at(240, open("create"));
    tap(900, AT.nameField);
    at(200, (s) => ({ ...s, caret: true }));
    count(at, 0, NAME.length, 1, 95, (s, v) => ({ ...s, typed: v }), 420);
    at(700, (s) => ({ ...s, caret: false }));
    tap(300, AT.createGroup);
    at(240, open("invite"));
    tap(1700, AT.inviteContact);
    at(1500, (s) => ({ ...s, fade: true }));
  }),

  // One group, many goals: an invite, your groups, The Emeralds, its goals.
  "gs-together": build<S>((at, tap) => {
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

export default function GroupFlow({ flow, label }: { flow: GroupFlowId; label: string }) {
  return flow === "gs-invite" ? <InviteCloseUp label={label} /> : <GroupPhone flow={flow} label={label} />;
}

function GroupPhone({ flow, label }: { flow: "gs-setup" | "gs-together"; label: string }) {
  const { s, boxRef } = usePlay(START[flow], POSTER[flow], SCRIPTS[flow]);
  return (
    <Phone
      s={s}
      stack={s.stack}
      screens={SCREENS[flow]}
      dir={F}
      label={label}
      boxRef={boxRef}
      overlay={(id) => (
        <>
          {/* Create a group: the name, typed. */}
          {id === "create" && (
            <span className="gsf-abs gsf-type" style={pos(30, 153.3)}>
              {NAME.slice(0, s.typed)}
              <i className={`gsf-caret${s.caret ? " is-on" : ""}`} />
            </span>
          )}
          {/* The invite: a sheet rising over the home. */}
          {id === "join" && <img className={`gsf-abs gsf-sheet${s.sheet ? " is-up" : ""}`} src={`${F}join-sheet.webp`} alt="" style={pos(0, 350, 375, 462)} draggable={false} />}
          {/* The Emeralds' goals: each bar fills to what's been saved (48%). */}
          {id === "goals" &&
            (
              [
                [300.4, "#1aafee"],
                [473.2, "#b17cfe"],
              ] as const
            ).map(([y, color]) => (
              <span key={color} className="gsf-abs gsf-bar" style={{ ...pos(29, y - 1.5, 317, 12), "--c": color, "--f": s.fill * 0.484 } as CSSProperties}>
                <i />
              </span>
            ))}
        </>
      )}
    />
  );
}

// The first attempt, as her close-up shows it (1288 x 1172): the goal
// screen filling to 100%, and the banner that rises to invite members.
function InviteCloseUp({ label }: { label: string }) {
  const { s, boxRef } = usePlay(START["gs-invite"], POSTER["gs-invite"], SCRIPTS["gs-invite"]);
  return (
    <CloseUp s={s} w={1288} h={1172} label={label} boxRef={boxRef}>
      <img className="gsd-goal" src={`${F}invite-goal.webp`} alt="" draggable={false} />
      <span className="gsd-bar" style={{ "--p": s.pct / 100 } as CSSProperties}>
        <i />
      </span>
      <span className="gsd-pct">{s.pct}%</span>
      <img className={`gsd-banner${s.banner ? " is-up" : ""}`} src={`${F}invite-banner.webp`} alt="" draggable={false} />
    </CloseUp>
  );
}
