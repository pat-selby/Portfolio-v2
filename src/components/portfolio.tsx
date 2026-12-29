"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion } from "motion/react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronDown, Play } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  lenses,
  pick,
  profile,
  projects,
  type LensKey,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { ExperienceStory } from "@/components/experience-story";
import { LearningNotes } from "@/components/learning-notes";
import { ProjectCard } from "@/components/project-card";
import { PortraitMark } from "@/components/portrait-mark";
import navStyles from "./portfolio-nav.module.css";
import { FloatingSocials, SocialLinks } from "@/components/socials";
import { DriftCard, HorizontalScroll, SmoothScroll, TiltCard } from "@/components/scroll-fx";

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
    const target = document.getElementById(window.location.hash.slice(1));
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
        target.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    const layouts = new ResizeObserver(align);
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      layouts.disconnect();
      for (const event of userInput) window.removeEventListener(event, stop, true);
    };
    const userInput = ["pointerdown", "touchstart", "wheel", "keydown", "hashchange", "pagehide"];
    for (const event of userInput) window.addEventListener(event, stop, { capture: true, passive: true });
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
      <SmoothScroll>
      <Nav resume={lens.resume} />
      <FloatingSocials />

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
                <TabsList aria-labelledby="focus-label" className="h-auto gap-0.5 rounded-full border border-[#d6d8d4] bg-transparent p-1">
                  {LENS_KEYS.map((key) => (
                    <TabsTrigger key={key} value={key} className="min-h-8 rounded-full px-4 text-sm text-[#485057] data-active:bg-[#193753] data-active:text-white">
                      {lenses[key].label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
            <span className="hero-availability"><i aria-hidden="true" /> Open to summer 2027 internships</span>
          </div>
        </section>

        {/* ------------------------------------------------ Projects */}
        <div id="projects" className="max-[900px]:scroll-mt-16">
          <HorizontalScroll
            key={lensKey}
            count={shown.length}
            header={
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-4xl font-semibold tracking-tighter md:text-5xl">Selected work.</h2>
                  <a href="#notes" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                    Read my phishing research <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
                <span className="text-sm text-muted-foreground">{shown.length} projects · keep scrolling</span>
              </div>
            }
          >
            {shown.map((p, i) => (
              <div
                key={p.id}
                className={cn("shrink-0 snap-start", i === 0 ? "w-[min(88vw,980px)]" : "w-[min(80vw,520px)]")}
              >
                <DriftCard index={i}>
                  <TiltCard>
                    <ProjectCard project={p} wide={i === 0} />
                  </TiltCard>
                </DriftCard>
              </div>
            ))}
          </HorizontalScroll>
        </div>

        <ExperienceStory />
        <LearningNotes />

        {/* --------------------------------------------------- About */}
        <section id="about" className="scroll-mt-14 bg-white">
          <div className="about-grid mx-auto grid max-w-5xl items-start gap-12 px-5 pt-16 sm:pt-24 md:grid-cols-[320px_minmax(0,1fr)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/about_avatar.webp"
              alt="Patrick Selby"
              width={682}
              height={1024}
              className="about-portrait aspect-[4/5] w-full rounded-[28px] object-cover object-top shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)]"
              loading="lazy"
            />
            <div className="min-w-0 pb-16 sm:pb-24">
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
        </section>

        {/* ------------------------------------------------- Contact */}
        <section id="contact" className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] bg-[radial-gradient(60%_60%_at_50%_100%,rgba(0,113,227,0.12),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-5xl px-5 py-28 text-center">
            <Reveal>
              <h2 className="mt-3 text-5xl font-semibold tracking-tighter text-balance md:text-7xl">Thanks for stopping by.</h2>
              <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
                Hiring for summer 2027, building something, or just want to say hi? Reach out.
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="group mt-8 inline-flex items-center gap-2 text-2xl font-medium text-primary md:text-3xl"
              >
                {profile.email}
                <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" />
              </a>
              <SocialLinks className="mt-10" />
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground">
          <span>Patrick Selby · Grambling, LA</span>
          <SocialLinks size="sm" />
          <a href="#top" className="hover:text-foreground">
            Back to top
          </a>
        </div>
      </footer>
      </SmoothScroll>
    </MotionConfig>
  );
}

function Nav({ resume }: { resume: string }) {
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const smile = Math.min(1, .7 * Math.min(1, y / 500) + .3 * y / total);
      element.style.setProperty("--nav-lift", Math.min(1, y / 110).toFixed(3));
      element.style.setProperty("--nav-progress", smile.toFixed(3));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const sizes = new ResizeObserver(queue);
    sizes.observe(document.body);
    draw();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      sizes.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <header ref={header} className={navStyles.header}>
      <div className={navStyles.glass}><div className={navStyles.bar}>
        <a href="#top" className={navStyles.name}>Patrick Selby</a>
        <nav className={navStyles.links} aria-label="Sections">
          <a href="#projects">Work</a>
          <a href="#experience">Story</a>
          <a href="#notes">Research</a>
          <a href="#about">About</a>
        </nav>
        <a
          href={resume}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ size: "sm" }), navStyles.resume)}
        >
          Resume
        </a>
        <a href="#top" className={navStyles.portrait} aria-label="Back to top, Patrick’s portrait">
          <PortraitMark />
        </a>
      </div></div>
    </header>
  );
}

function FeaturedProject({ cyber }: { cyber: boolean }) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="featured-project" aria-labelledby="featured-title">
      <figcaption>
        <p className="featured-kicker">Featured project</p>
        <h2 id="featured-title">{cyber ? "ScanSafe" : "UniQR"}</h2>
        <p>{cyber ? "Check where a QR code leads before opening it." : "Read a QR code right from your screen."}</p>
      </figcaption>
      <div className="featured-screen">
        {cyber ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src="/assets/scansafe_app.webp" alt="ScanSafe on a phone with a QR code ready to check" width={800} height={800} />
        ) : playing ? (
          <video
            src="/assets/uniqr-demo.mp4" poster="/assets/uniqr.webp" controls autoPlay playsInline
            aria-label="UniQR launch demo" onEnded={() => setPlaying(false)}
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="demo-launch" aria-label="Play the 28-second UniQR demo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/uniqr.webp" alt="" width={800} height={450} />
            <span><Play size={16} fill="currentColor" aria-hidden="true" /> Watch demo <small>0:28</small></span>
          </button>
        )}
      </div>
      <a className="featured-repo" href={cyber ? "https://github.com/pat-selby/scan-safe" : "https://github.com/pat-selby/uniqr"}>
        View project on GitHub <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </figure>
  );
}
