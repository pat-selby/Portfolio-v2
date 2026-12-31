"use client";

import { useEffect, useState, type KeyboardEvent, type MouseEvent } from "react";
import { ArrowRight, Download, Mail } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  featuredProjects,
  intro,
  leadership,
  lenses,
  otherProjects,
  pick,
  portfolioLens,
  profile,
  receipts,
  work,
  type LensKey,
  type Project,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { ExperienceChat } from "@/components/experience-chat";
import { SocialLinks } from "@/components/socials";
import { DriftCard, HorizontalScroll, TiltCard } from "@/components/scroll-fx";
import { PortfolioFilm, PortfolioMotionProvider, ResultsStrip } from "@/components/portfolio-motion";
import { PortfolioNav } from "@/components/portfolio-nav";
import { ProjectLink } from "@/components/project-link";
import { useSectionPin } from "@/components/use-section-pin";

const LENS_KEYS: LensKey[] = ["general", "cyber", "swe"];

export function Portfolio({ initialLens }: { initialLens: LensKey }) {
  return <PortfolioMotionProvider><PortfolioPage initialLens={initialLens} /></PortfolioMotionProvider>;
}

function PortfolioPage({ initialLens }: { initialLens: LensKey }) {
  const portrait = useSectionPin("paired");
  const [lensKey, setLensKey] = useState<LensKey>(initialLens);

  useEffect(() => {
    const restore = () => setLensKey(portfolioLens(new URLSearchParams(location.search).get("lens")));
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const choose = (event: MouseEvent<HTMLAnchorElement>, key: LensKey) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (key === lensKey) return;
    const url = new URL(window.location.href);
    url.searchParams.set("lens", key);
    window.history.pushState(null, "", url);
    setLensKey(key);
  };

  function moveFocus(event: KeyboardEvent<HTMLElement>) {
    const links = [...event.currentTarget.querySelectorAll("a")];
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index < 0) return;
    const next = { ArrowRight: (index + 1) % links.length, ArrowLeft: (index + links.length - 1) % links.length, Home: 0, End: links.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    links[next].focus();
  }
  const lens = lenses[lensKey];
  const shown = [...featuredProjects, ...pick(otherProjects, lens.projects)];

  return (
    <>
      <PortfolioNav resume={lens.resume} />

      <main id="top" tabIndex={-1} aria-labelledby="portfolio-title" className="portfolio-main overflow-x-clip">
        {/* ---------------------------------------------------- Hero */}
        <section className="portfolio-hero">
          <div className="portfolio-hero-layout">
            <div className="portfolio-intro">
              <Badge variant="secondary" className="h-7 rounded-full border border-border bg-white px-3 text-[13px] font-medium">
                <span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-500" />
                Open to summer 2027 internships
              </Badge>

              <h1 id="portfolio-title">
                {intro.greeting}
              </h1>

              <p key={lensKey} className="portfolio-headline">{lens.headline}</p>

              <p className="portfolio-subtitle">{lens.sub}</p>

              <dl className="portfolio-details">
                <dt className="font-medium text-primary">Looking for</dt>
                <dd className="text-muted-foreground">{intro.lookingFor}</dd>
                <dt className="font-medium text-primary">So far</dt>
                <dd className="text-muted-foreground">{intro.soFar}</dd>
              </dl>

              <div className="portfolio-actions">
                <nav className="portfolio-lenses" aria-label="Portfolio views" onKeyDown={moveFocus}>
                  {LENS_KEYS.map(key => (
                    <a key={key} href={"?lens=" + key} aria-current={key === lensKey ? "page" : undefined} onClick={event => choose(event, key)}>{lenses[key].label}</a>
                  ))}
                </nav>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-6 text-[15px] hover:bg-primary/90")}
                  >
                    <Mail /> Get in touch
                  </a>
                  <a
                    href={lens.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full bg-white px-6 text-[15px]")}
                  >
                    <Download /> Resume
                  </a>
                </div>
              </div>
            </div>

            <section id="featured" className="portfolio-featured" aria-labelledby="featured-title">
              <h2 id="featured-title">Featured projects</h2>
              <div className="portfolio-highlights">
                {featuredProjects.map(({ id, title, video, image, href, highlight }) => (
                  <article key={id} className="portfolio-highlight">
                    {video ? (
                      <PortfolioFilm src={video} poster={image} label={`${title} launch video`} />
                    ) : (
                      // The adjacent title and link describe the project.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={highlight.poster ?? image} alt="" width={640} height={360} />
                    )}
                    <div className="portfolio-highlight-copy">
                      <h3>{title}</h3>
                      <p>{highlight.description}</p>
                      <ProjectLink href={highlight.href ?? href} title={title} label={highlight.action} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>

        {/* --------------------------------------------------- Stats */}
        <section aria-label="Results" className="border-y border-border bg-white py-8">
          <ResultsStrip>
            {receipts.map((r) => (
              <div key={r.value} className="flex w-[300px] shrink-0 flex-col border-r border-border px-8">
                <div className="text-3xl font-semibold tracking-tight text-primary">{r.value}</div>
                <div className="mt-1.5 text-sm leading-snug text-muted-foreground">{r.label}</div>
              </div>
            ))}
          </ResultsStrip>
        </section>

        {/* ------------------------------------------------ Projects */}
        <div id="projects" role="region" tabIndex={-1} aria-labelledby="projects-title" data-section-tone="dark">
          <HorizontalScroll
            key={lensKey}
            count={shown.length}
            header={
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id="projects-title" className="text-4xl font-semibold tracking-tighter md:text-5xl">Selected work.</h2>
                  <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px]">
                    <span className="text-muted-foreground">MSU XAI paper</span>
                    <a
                      href="/research/phishing-url-detection.pdf"
                      className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-current"
                    >
                      Phishing URL Detection with Uncertain Training Labels (PDF)
                    </a>
                    <a
                      href="https://phishing-fieldnotes-patrick-selby.pescybers.chatgpt.site/paper"
                      aria-label="Read the MSU XAI paper as a web page"
                      className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
                    >
                      Web version
                    </a>
                  </p>
                </div>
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

        {/* ---------------------------------------------- Experience */}
        <section id="experience" tabIndex={-1} aria-labelledby="experience-title" className="bg-white">
          <ExperienceChat
            key={lensKey}
            roles={pick(work, lens.work)}
            header={
              <>
                <h2 id="experience-title" className="text-4xl font-semibold tracking-tighter md:text-5xl">Experience.</h2>
              </>
            }
          />
        </section>

        {/* ---------------------------------- Leadership and skills */}
        <section id="leadership" tabIndex={-1} aria-labelledby="leadership-title" className="portfolio-leadership">
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5">
            <h2 id="leadership-title" className="text-4xl font-semibold tracking-tighter md:text-5xl">Beyond the code.</h2>
          </div>
          <div
            key={lensKey}
            role="region" aria-label="Leadership and skills" tabIndex={0} className="portfolio-leadership-cards"
          >
            {pick(leadership, lens.leadership).map((r) => (
              <TiltCard key={r.id} className="w-[min(82vw,380px)] shrink-0 snap-start">
              <article className="h-full rounded-[28px] border border-border bg-white p-7">
                <div className="text-sm text-muted-foreground">Leadership · {r.dates}</div>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{r.org}</h3>
                <div className="text-sm text-muted-foreground">{r.role}</div>
                <p className="mt-4 leading-relaxed">{r.points[0]}</p>
              </article>
              </TiltCard>
            ))}
            {lens.skills.map((g) => (
              <TiltCard key={g.group} className="w-[min(82vw,340px)] shrink-0 snap-start">
              <article className="h-full rounded-[28px] bg-muted p-7">
                <div className="text-sm text-muted-foreground">Skills</div>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{g.group}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {g.items.map((sk) => (
                    <Badge key={sk} variant="outline" className="h-7 rounded-full bg-white px-3 text-[13px] font-normal">
                      {sk}
                    </Badge>
                  ))}
                </div>
              </article>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* --------------------------------------------------- About */}
        <section id="about" tabIndex={-1} aria-labelledby="about-title" className="bg-white py-24">
          <div className="about-grid mx-auto grid max-w-5xl items-center gap-12 px-5 md:grid-cols-[320px_1fr]">
            <div ref={portrait.slot} className="about-portrait-slot"><div ref={portrait.pin} className="about-portrait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/about_avatar.webp"
                alt="Patrick Selby"
                width={682}
                height={1024}
                className="aspect-[4/5] w-full max-w-[320px] rounded-[28px] object-cover object-top shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)]"
                loading="lazy"
              />
            </div></div>
            <div className="portfolio-reveal">
              <h2 id="about-title" className="text-4xl font-semibold tracking-tighter md:text-5xl">About me.</h2>
              <p className="mt-6 text-lg leading-relaxed">
                I love coding, mostly when it fixes something that gets in my way, or in the way of the people
                around me.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Lately that means developer tools and small fixes for my own life as a student. I&apos;m a
                cybersecurity student at {profile.school}, I love software engineering and cybersecurity, and I
                was born and raised in Ghana.
              </p>
              <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-muted p-4">
                  <dt className="text-sm text-muted-foreground">Degree</dt>
                  <dd className="mt-1 font-medium">{profile.degree}</dd>
                </div>
                <div className="rounded-2xl bg-muted p-4">
                  <dt className="text-sm text-muted-foreground">What I love</dt>
                  <dd className="mt-1 font-medium">Software engineering and cybersecurity</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------- Contact */}
        <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="portfolio-contact relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] bg-[radial-gradient(60%_60%_at_50%_100%,rgba(0,113,227,0.12),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-5xl px-5 py-20 text-center">
            <div className="portfolio-reveal">
              <h2 id="contact-title" className="text-5xl font-semibold tracking-tighter text-balance md:text-7xl">Get in touch.</h2>
              <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
                Hiring for summer 2027, building something, or just want to say hi? Reach out.
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="group mt-8 inline-flex min-h-11 max-w-full items-center justify-center gap-2 text-[clamp(1rem,5.7vw,1.5rem)] font-medium text-primary md:text-3xl"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">{profile.email}</span>
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </a>
              <SocialLinks className="mt-10" />
            </div>
          </div>
        </section>
      </main>

      <footer className="portfolio-footer" data-section-tone="dark">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground">
          <span>Patrick Selby · Grambling, LA</span>
          <SocialLinks size="sm" />
          <a href="#top" className="inline-flex min-h-11 items-center hover:text-foreground">
            Back to top
          </a>
        </div>
      </footer>
    </>
  );
}


// The UniQR film is in the hero, so its card shows the screenshot.
const HERO_VIDEO_PROJECT = "uniqr";

function ProjectCard({ project, wide }: { project: Project; wide: boolean }) {
  const media = project.video && project.id !== HERO_VIDEO_PROJECT ? (
    <video
      src={project.video}
      poster={project.image}
      className="h-full w-full bg-[#eff0f3] object-contain"
      muted={!project.videoOnClick}
      loop={!project.videoOnClick}
      playsInline
      controls
      preload={project.videoOnClick ? "none" : "metadata"}
      aria-label={`${project.title} demo video`}
    />
  ) : project.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={project.image}
      alt={`${project.title} screenshot`}
      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover/tilt:scale-[1.06]"
      loading="lazy"
    />
  ) : (
    <div className="flex h-full w-full items-end bg-[linear-gradient(135deg,#e8f1ff_0%,#f5f5f7_60%)] p-8">
      <span className="text-4xl font-semibold tracking-tighter text-[#0071e3]/80 md:text-5xl">{project.title}</span>
    </div>
  );

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[28px] border border-border bg-white transition-shadow duration-300 hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.3)]",
        wide && "md:grid md:grid-cols-[1.25fr_1fr]"
      )}
    >
      <div className={cn("h-[min(26vh,230px)] overflow-hidden", wide && "md:h-[min(40vh,380px)]")}>{media}</div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="text-[13px] font-medium text-muted-foreground">{project.stack}</div>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{project.title}</h3>
        <p className="mt-3 leading-relaxed">{project.summary}</p>
        <p className="mt-3 font-medium leading-relaxed">{project.result}</p>
        {project.href && <ProjectLink href={project.href} title={project.title} label={project.hrefLabel ?? project.title} />}
      </div>
    </article>
  );
}
