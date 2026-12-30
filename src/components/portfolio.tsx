"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Maximize2, X } from "lucide-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  lenses,
  pick,
  profile,
  projects,
  type LensKey,
} from "@/lib/content";
import { ExperienceStory } from "@/components/experience-story";
import { LearningNotes } from "@/components/learning-notes";
import { ProjectDeck } from "@/components/project-deck";
import { PortfolioNavigation } from "@/components/portfolio-navigation";
import { SocialLinks } from "@/components/socials";
import { useSectionPin } from "@/components/use-section-pin";

const LENS_KEYS: LensKey[] = ["general", "cyber", "swe"];
const spring = { type: "spring" as const, stiffness: 120, damping: 20 };

/** Slides content up as it enters the viewport. Transform only, so nothing is
 *  ever hidden from a screenshot, a slow device, or a reader with JS off. */
function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ y: 28 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ ...spring, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Portfolio() {
  // Server renders General; ?lens=cyber is read after mount so a link sent
  // with an application opens on the right view.
  const [lensKey, setLensKey] = useState<LensKey>("general");

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lens");
    if (fromUrl && (LENS_KEYS as string[]).includes(fromUrl)) setLensKey(fromUrl as LensKey);
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    const target = document.getElementById(id);
    const page = document.getElementById("top");
    if (!target || !page || !page.contains(target)) return;
    if (target instanceof HTMLDetailsElement) target.open = true;

    // The project and story tracks gain their scroll distances after hydration.
    // Keep a directly linked section in place until the visitor takes control.
    let frame = 0;
    let stopped = false;
    const align = () => {
      if (stopped || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    const layouts = new ResizeObserver(align);
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      layouts.disconnect();
      window.removeEventListener("portfolio:chrome-resize", align);
      for (const event of userInput) window.removeEventListener(event, stop, true);
    };
    const userInput = ["pointerdown", "touchstart", "wheel", "keydown", "hashchange", "pagehide"];
    for (const event of userInput) window.addEventListener(event, stop, { capture: true, passive: true });
    window.addEventListener("portfolio:chrome-resize", align);
    layouts.observe(page);
    layouts.observe(target);
    document.fonts.ready.then(align);
    align();
    return stop;
  }, []);

  const choose = (key: LensKey) => {
    setLensKey(key);
    const url = new URL(window.location.href);
    url.searchParams.set("lens", key);
    window.history.replaceState(null, "", url);
  };

  const lens = lenses[lensKey];
  const shown = pick(projects, lens.projects);

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioNavigation resume={lens.resume} />

      <main id="top" className="overflow-x-clip">
        <section className="portfolio-hero" aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="hero-greeting">Hey, I’m Patrick Selby.</p>
              <h1 id="hero-title">
                <span>{lens.headline[0]}</span>{" "}
                <em>{lens.headline[1]}</em>
              </h1>
              <p className="hero-description">{lens.sub}</p>
              <div className="hero-actions">
                <a className="hero-work" href="#projects">Explore my work <ArrowDownRight size={17} aria-hidden="true" /></a>
                <a className="hero-contact" href={`mailto:${profile.email}`}>Get in touch <ArrowUpRight size={15} aria-hidden="true" /></a>
              </div>
            </div>
            <FeaturedProject key={lensKey === "cyber" ? "scansafe" : "uniqr"} cyber={lensKey === "cyber"} />
          </div>
          <div className="hero-foot">
            <div className="hero-lenses">
              <span id="focus-label">View by focus</span>
              <Tabs value={lensKey} onValueChange={(v) => choose(v as LensKey)}>
                <TabsList aria-labelledby="focus-label" className="h-auto gap-0.5 rounded-full border border-border bg-transparent p-1">
                  {LENS_KEYS.map((key) => (
                    <TabsTrigger key={key} value={key} className="min-h-9 rounded-full px-4 text-sm text-muted-foreground data-active:bg-foreground data-active:text-white">
                      {lenses[key].label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
            <span className="hero-availability"><i aria-hidden="true" /> Open to summer 2027 internships</span>
          </div>
        </section>

        <ProjectDeck projects={shown} />

        <ExperienceStory />
        <LearningNotes />

        {/* --------------------------------------------------- About */}
        <section id="about" className="bg-[var(--surface-dark)]">
          <div className="about-sheet">
            <div className="about-grid">
              <AboutPortrait />
              <div className="min-w-0 pb-4">
                <h2 className="text-4xl font-semibold tracking-tighter md:text-5xl">From Ghana to Grambling.</h2>
                <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">
                  I grew up in Ghana. I study computer science with a minor in cybersecurity at {profile.school} in Louisiana.
                </p>
                <h3 className="mt-8 border-t border-border pt-5 text-xl font-semibold tracking-tight">On campus</h3>
                <dl className="community-roles">
                  <div>
                    <dt>S.E.C.U.R.E. Cybersecurity Club</dt>
                    <dd>I ran 18 prep sessions and helped 15 students enter their first CTF or hackathon.</dd>
                  </div>
                  <div>
                    <dt>Team BlackStart</dt>
                    <dd>I organized Grambling’s team and registered us for the 2026 DOE CyberForce Competition.</dd>
                  </div>
                </dl>
                <details className="toolbox">
                  <summary>Tools I use <ChevronDown size={16} aria-hidden="true" /></summary>
                  <dl>
                    {lens.skills.map((group) => (
                      <div key={group.group}>
                        <dt>{group.group}</dt>
                        <dd>{group.items.join(", ")}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------- Contact */}
        <section id="contact" className="contact-band" data-nav-tone="dark" aria-labelledby="contact-heading">
          <div className="contact-inner">
            <Reveal>
              <h2 id="contact-heading">Thanks for <em>stopping by.</em></h2>
            </Reveal>
            <div className="contact-links">
              <p>Hiring for summer 2027, building something, or just want to say hi? Reach out.</p>
              <a href={`mailto:${profile.email}`} className="contact-email">
                {profile.email} <ArrowUpRight size={20} aria-hidden="true" />
              </a>
              <SocialLinks size="sm" className="contact-socials" />
            </div>
          </div>
        </section>
      </main>

      <footer className="portfolio-footer" data-nav-tone="dark">
        <div>
          <span>Patrick Selby · Grambling, LA</span>
          <a href="#top">Back to top <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </footer>
    </MotionConfig>
  );
}

function AboutPortrait() {
  const slot = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useSectionPin(slot, panel, !reduce);

  return (
    <div ref={slot} className="about-slot pin-slot">
      <div ref={panel} className="pin-panel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/about_avatar.webp" alt="Patrick Selby" width={682} height={1024}
          className="about-portrait" loading="lazy" />
      </div>
    </div>
  );
}

function FeaturedProject({ cyber }: { cyber: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [showDemo, setShowDemo] = useState(false);
  const openDemo = () => {
    dialog.current?.showModal();
    setShowDemo(true);
  };

  return (
    <figure className="featured-project" aria-labelledby="featured-title">
      <figcaption>
        <p className="featured-kicker">Featured project</p>
        <h2 id="featured-title">{cyber ? "ScanSafe" : "UniQR"}</h2>
        <p>{cyber ? "Check where a QR code leads before opening it." : "Read a QR code right from your screen."}</p>
      </figcaption>
      <div className={`featured-screen ${cyber ? "featured-phone" : ""}`}>
        {cyber ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src="/assets/scansafe_app.webp" alt="ScanSafe on a phone with a QR code ready to check" width={800} height={800} />
        ) : (
          <button type="button" onClick={openDemo} className="demo-launch" aria-haspopup="dialog" aria-label="Open the 28-second UniQR demo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/uniqr.webp" alt="" width={800} height={450} />
            <span><Maximize2 size={14} aria-hidden="true" /> Open demo <small>0:28</small></span>
          </button>
        )}
      </div>
      <a className="featured-repo" href={cyber ? "https://github.com/pat-selby/scan-safe" : "https://github.com/pat-selby/uniqr"}>
        View project on GitHub <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      {!cyber && <dialog ref={dialog} className="demo-dialog" aria-labelledby="demo-title"
        onClose={() => setShowDemo(false)} onClick={event => {
          if (event.target === event.currentTarget) {
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
          }
        }}>
        <div className="demo-dialog-heading">
          <h2 id="demo-title">UniQR demo</h2>
          <button type="button" aria-label="Close demo" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
        </div>
        {showDemo && <video src="/assets/uniqr-demo.mp4" controls autoPlay playsInline aria-label="UniQR launch demo" />}
      </dialog>}
    </figure>
  );
}
