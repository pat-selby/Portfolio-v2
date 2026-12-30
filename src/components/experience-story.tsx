"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { StoryVisual, type StoryScene } from "./story-visual";
import { useSectionPin } from "./use-section-pin";
import styles from "./experience-story.module.css";

type Chapter = {
  scene: StoryScene;
  label: string;
  place: string;
  period: string;
  title: string;
  story: string;
  link?: { label: string; href: string };
  detail?: string;
};

const chapters: Chapter[] = [
  {
    scene: "scansafe", label: "ScanSafe", place: "Grambling State AIoT Lab", period: "Spring 2026",
    title: "Where does this code lead?",
    story: "I built ScanSafe to check the link behind a QR code before opening it. Testing 28 URLs showed me where my rules fell short. They caught most ordinary phishing links and missed most of the more sophisticated ones.",
    link: { label: "See ScanSafe", href: "https://github.com/pat-selby/scan-safe" },
  },
  {
    scene: "fraud", label: "AI4ALL", place: "AI4ALL Ignite", period: "Summer 2026",
    title: "The fraud we missed.",
    story: "At AI4ALL, I built the random forest for our four-person fraud detection team. We ended up choosing XGBoost. It caught more of the fraudulent transactions, and those missed cases mattered to us.",
  },
  {
    scene: "retrieval", label: "Retrieval", place: "Grambling State University", period: "Since August 2026",
    title: "Where did that answer come from?",
    story: "I’m part of a five-person study on language models for security work. I’m building the pipeline that retrieves current threat intelligence, and I’m working on how we evaluate the answers.",
  },
  {
    scene: "phishing", label: "MSU XAI", place: "Mississippi State University", period: "XAI program",
    title: "What did the cutoff hide?",
    story: "I hid half the phishing labels during training. At the same 0.5 cutoff, positive-unlabeled learning caught 41.3% of phishing links on held-out domains. Supervised learning caught 2.4%.",
    detail: "When I tuned each model’s cutoff on labeled validation data, the gap in mean test F1 fell from 0.484 to 0.0047.",
    link: { label: "Read my research paper (PDF)", href: "/research/phishing-url-detection.pdf" },
  },
  {
    scene: "casebook", label: "Casebook", place: "CloudTrail Casebook", period: "December 2026",
    title: "When did the access change?",
    story: "I built CloudTrail Casebook so a reviewer can follow an AWS access change back to the events behind it. In my sample case, a request to attach a policy fails twice. Six minutes after the second denial, it succeeds.",
    link: { label: "Open the sample case", href: "https://github.com/pat-selby/cloudtrail-casebook" },
  },
];

const lastChapter = chapters.length - 1;

function ChapterLink({ link }: { link: NonNullable<Chapter["link"]> }) {
  return <a className={styles.chapterLink} href={link.href}>{link.label} <ArrowUpRight size={15} aria-hidden="true" /></a>;
}

export function ExperienceStory() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const transcript = useRef<HTMLDetailsElement>(null);
  const chapterButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const geometry = useSectionPin(runway, stage, pinned, (offset, travel) => {
    if (travel <= 0) return;
    const index = Math.round(offset * lastChapter / travel);
    setActive(Math.max(0, Math.min(lastChapter, index)));
  });

  useEffect(() => {
    const panel = stage.current;
    if (!panel) return;
    const section = panel.closest("section");
    if (!section) return;
    const manual = window.matchMedia("(prefers-reduced-motion: reduce), (max-height: 560px)");
    const measure = () => {
      const clearance = parseFloat(getComputedStyle(section).scrollMarginTop);
      setPinned(!manual.matches && panel.offsetHeight + clearance + 12 <= window.innerHeight);
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(panel);
    window.addEventListener("resize", measure);
    window.addEventListener("portfolio:chrome-resize", measure);
    manual.addEventListener("change", measure);
    measure();
    return () => {
      sizes.disconnect();
      manual.removeEventListener("change", measure);
      window.removeEventListener("portfolio:chrome-resize", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const panel = stage.current;
    if (!panel) return;
    // Pause offscreen artwork. The final, static composition is supplied by CSS for reduced motion.
    const entry = new IntersectionObserver(([item]) => {
      panel.style.setProperty("--story-play-state", item.isIntersecting ? "running" : "paused");
    });
    entry.observe(panel);
    return () => entry.disconnect();
  }, []);

  useEffect(() => {
    const button = chapterButtons.current[active];
    const row = button?.parentElement;
    if (button && row && row.scrollWidth > row.clientWidth) {
      const center = button.offsetLeft + button.offsetWidth / 2;
      row.scrollTo({ left: center - row.clientWidth / 2, behavior: "instant" });
    }
  }, [active]);

  const choose = (index: number) => {
    if (pinned && geometry.current.travel > 0) {
      const { start, travel } = geometry.current;
      // The final chapter lands where the stage releases into the transcript.
      const target = Math.round(start + travel * index / lastChapter);
      window.scrollTo({ top: target, behavior: "instant" });
    }
    setActive(index);
  };

  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = {
      ArrowLeft: Math.max(0, index - 1), ArrowRight: Math.min(lastChapter, index + 1),
      Home: 0, End: lastChapter,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = keys[event.key];
    chapterButtons.current[next]?.focus({ preventScroll: true });
    choose(next);
  };

  const chapter = chapters[active];
  return (
    <section id="experience" aria-labelledby="experience-title" className={styles.story}>
      <div className={styles.inner}>
        <header className={styles.heading}>
          <div>
            <p>Experience</p>
            <h2 id="experience-title">The questions <em>behind my work.</em></h2>
          </div>
          <a href="#story-text" onClick={() => { if (transcript.current) transcript.current.open = true; }}>Read as text <ArrowDown size={14} aria-hidden="true" /></a>
        </header>

        <div ref={runway} className={`pin-slot ${styles.runway}`} data-pinned={pinned} style={{ "--chapter-steps": lastChapter } as CSSProperties}>
          <div ref={stage} className={`pin-panel ${styles.stage}`}>
            <div className={styles.screen}>
              <div className={styles.art}>
                <StoryVisual key={chapter.scene} scene={chapter.scene} />
              </div>
              <div className={styles.panels}>
                {chapters.map((item, i) => (
                  <article key={item.scene} id={`story-${item.scene}`} className={styles.panel}
                    aria-hidden={active !== i} inert={active !== i} data-current={active === i}>
                    <p className={styles.counter}>Chapter {String(i + 1).padStart(2, "0")} <span>/ {String(chapters.length).padStart(2, "0")}</span></p>
                    <p className={styles.place}>{item.place} <span>·</span> {item.period}</p>
                    <h3>{item.title}</h3>
                    <p className={styles.copy}>{item.story}</p>
                    {item.link && <ChapterLink link={item.link} />}
                  </article>
                ))}
              </div>
            </div>
            <div className={styles.navigation} role="group" aria-label="Story chapters">
              {chapters.map((item, i) => (
                <button key={item.scene} type="button" ref={el => { chapterButtons.current[i] = el; }}
                  onClick={() => choose(i)} onKeyDown={event => navigate(event, i)}
                  aria-current={active === i ? "step" : undefined} aria-controls={`story-${item.scene}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <details id="story-text" ref={transcript} className={styles.transcript}>
          <summary>Read the full story <span aria-hidden="true">+</span></summary>
          <ol>
            {chapters.map(item => <li key={item.scene}>
              <p className={styles.place}>{item.place} · {item.period}</p>
              <h3>{item.title}</h3>
              <p>{item.story}{item.detail && ` ${item.detail}`}</p>
              {item.link && <ChapterLink link={item.link} />}
            </li>)}
          </ol>
          <h3>More security work</h3>
          <p><strong>CodePath.</strong> I pieced together Windows events to investigate a privilege change and wrote a runbook for the next analyst.</p>
          <p><strong>Hydroficient.</strong> I worked on ways for connected devices to recognize when an old message was being replayed.</p>
        </details>
      </div>
    </section>
  );
}
