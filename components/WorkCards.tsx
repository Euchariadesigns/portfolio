"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { homeProjects as projects } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import ProjectIcon from "./ProjectIcon";
import Visual from "./visuals";

/*
  Selected work: every project open, with nothing to click to find out what
  it is. Each card says what she did and what came of it, in one sentence,
  and its visual plays as soon as the card
  is on screen. The whole card (and its "Read case study" button) opens the
  case study. Best work first.

  It reuses the open card's look from the old click-to-open list (.acc .card
  in globals.css). On computers the cards share a height; on phones each
  grows with its content, the sentence on its own lines under the title.
*/

type Geo = { bodyH: number; openHead: number; phone: boolean };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function readGeo(list: HTMLElement): Geo {
  const cs = getComputedStyle(list);
  const openHead = parseFloat(cs.getPropertyValue("--open-head")) || 84;
  const phone = window.matchMedia("(max-width: 600px)").matches;
  const openH = Math.round(clamp(window.innerHeight - 268, 400, 468));
  return { bodyH: openH - openHead, openHead, phone };
}

function Card({ p, geo }: { p: Project; geo: Geo | null }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [wraps, setWraps] = useState(false);

  // The visual plays while the card is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Height: the header plus the tiles (phones: the tiles' own height).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !geo) return;
    // Phones: the card simply grows with its content (CSS).
    el.style.height = geo.phone ? "" : `${geo.openHead + geo.bodyH}px`;
    const pitch = el.querySelector<HTMLElement>(".card-summary");
    setWraps(!!pitch && pitch.offsetHeight > 28);
  }, [geo]);

  return (
    <article
      ref={ref}
      data-state="open"
      data-go=""
      data-wraps={wraps ? "" : undefined}
      className={`card card--static tone-${p.tone} ink-${p.box.ink}`}
      style={{ "--surface": p.surface.color, "--box": p.box.color, "--box-image": p.box.image, "--box-size": p.box.size } as CSSProperties}
    >
      <Link className="card-hit" href={p.href} aria-label={`${p.title}: read the case study`} />
      <header className="card-head">
        <ProjectIcon project={p} />
        <div className="card-titles">
          <span className="card-title">{p.title}</span>
          <span className="card-summary">{p.pitch ?? p.summary}</span>
        </div>
        <div className="card-side">
          <span className="card-go" aria-hidden="true">
            <span className="card-go-label">Read case study</span>
            <span className="card-go-icon">
              <svg viewBox="0 0 16 16">
                <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
              </svg>
              <svg viewBox="0 0 16 16">
                <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
              </svg>
            </span>
          </span>
        </div>
      </header>
      {/* Phones: the sentence gets its own lines under the title. */}
      <div className="card-pitch" aria-hidden="true">
        {p.pitch ?? p.summary}
      </div>
      <div className="card-body" aria-hidden="true">
        <Visual id={p.id} active={seen} />
      </div>
    </article>
  );
}

export default function WorkCards() {
  const listRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => setGeo(readGeo(list));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div className="stack-wrap">
      <div className="stack-meta">
        <span className="eyebrow">Selected work</span>
        <span className="stack-meta-r">
          <Link className="see-all" href="/work">
            See all work
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8h9M8.5 4l4 4-4 4" />
            </svg>
          </Link>
        </span>
      </div>
      <div
        ref={listRef}
        className="acc acc--open"
        style={geo ? ({ "--body-h": `${geo.bodyH}px`, "--body-w": "100%" } as CSSProperties) : undefined}
      >
        {projects.map((p) => (
          <Card key={p.id} p={p} geo={geo} />
        ))}
      </div>
    </div>
  );
}
