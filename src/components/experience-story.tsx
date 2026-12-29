import { ArrowUpRight } from "lucide-react";

const chapters = [
  {
    period: "Spring 2026",
    place: "Grambling State AIoT Lab",
    title: "Checking a link before opening it",
    story: "I built ScanSafe to check the link behind a QR code. My 28-link test showed where the rules fell short. They caught most ordinary phishing links and missed most of the more sophisticated ones.",
  },
  {
    period: "Summer 2026",
    place: "AI4ALL Ignite",
    title: "Looking at the fraud we missed",
    story: "I built a random forest for our four-person fraud detection team. We chose another model, XGBoost, because it caught more of the fraudulent transactions.",
  },
  {
    period: "Since August 2026",
    place: "Grambling State University",
    title: "Giving a model sources to work with",
    story: "I’m part of a five-person study on language models for security work. I’m building the pipeline that retrieves current threat intelligence and working on how we evaluate the answers.",
  },
  {
    period: "At my desk now",
    place: "OpenBot",
    href: "https://github.com/openbot-hub/openbot",
    title: "Working with AI outside the lab",
    story: "I use OpenBot to give tasks to AI assistants and review their work in one place. I’m still learning which tasks I can hand off and which ones need a closer look.",
  },
];

const recallResults = [
  { method: "Positive-unlabeled learning", percent: 41.3 },
  { method: "Supervised learning", percent: 2.4 },
];

export function ExperienceStory() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="scroll-mt-14 bg-[#122840] text-[#f7faff]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <p className="mb-4 font-mono text-xs tracking-wider text-[#a5ceff]">Experience</p>
        <h2 id="experience-title" className="max-w-[19ch] text-balance text-[clamp(2.35rem,5.2vw,4.4rem)] leading-[1.05] font-semibold tracking-[-0.055em]">
          From QR codes to AI research.
        </h2>

        <div className="mt-10 grid items-start gap-10 min-[54rem]:grid-cols-[1fr_0.94fr] lg:mt-12 lg:gap-16">
          <div>
            <ol aria-label="My experience" className="pl-1.5">
              {chapters.map((chapter) => (
                <li key={chapter.place} className="relative border-l border-[#496077] pb-8 pl-6 last:border-transparent last:pb-0">
                  <span aria-hidden="true" className="absolute top-1.5 -left-[4.5px] size-2 rounded-full bg-[#95c7ff]" />
                  <p className="text-xs leading-5 font-medium text-[#b5c9dc]">
                    {chapter.period} <span aria-hidden="true">·</span>{" "}
                    {chapter.href ? <a className="underline underline-offset-4" href={chapter.href}>{chapter.place}</a> : chapter.place}
                  </p>
                  <h3 className="mt-1 text-[1.28rem] leading-tight font-semibold tracking-tight sm:text-[1.4rem]">{chapter.title}</h3>
                  <p className="mt-2 max-w-[55ch] text-[15px] leading-relaxed text-[#d6e1ed]">{chapter.story}</p>
                </li>
              ))}
            </ol>
            <details className="mt-6 border-t border-[#496077] pt-2 text-sm text-[#d6e1ed]">
              <summary className="w-fit cursor-pointer py-3 font-semibold text-[#b8d9ff]">More security work</summary>
              <p className="mt-1 leading-relaxed"><strong className="text-white">CodePath.</strong> I pieced together Windows events to investigate a privilege change and wrote a runbook for the next analyst.</p>
              <p className="mt-3 leading-relaxed"><strong className="text-white">Hydroficient.</strong> I worked on ways for connected devices to recognize when an old message was being replayed.</p>
            </details>
          </div>

          <figure className="overflow-hidden rounded-[1.5rem] bg-[#f2f7ff] text-[#152d49]">
            <figcaption className="px-6 pt-7 sm:px-8 sm:pt-8">
              <p className="font-mono text-[0.72rem] leading-relaxed font-medium tracking-wide text-[#295883]">Mississippi State University · XAI</p>
              <h3 className="mt-3 max-w-[21ch] text-balance text-[clamp(1.6rem,3vw,2.15rem)] leading-[1.08] font-semibold tracking-[-0.045em]">
                Which phishing links did the models catch?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#385068]">
                I hid half the phishing labels during training. Here’s the share of phishing links each method caught on held-out domains at the same 0.5 cutoff.
              </p>
            </figcaption>

            <dl className="mx-6 mt-6 space-y-4 sm:mx-8">
              {recallResults.map(({ method, percent }) => (
                <div key={method} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1">
                  <dt className="text-sm font-medium">{method}</dt>
                  <dd className="contents">
                    <span className="font-mono text-base font-semibold tabular-nums">{percent}%</span>
                    <span aria-hidden="true" className="col-span-2 h-2.5 overflow-hidden rounded-sm bg-[#d7e3f1]">
                      <span className="block h-full rounded-sm bg-[#216ac2]" style={{ width: `${percent}%` }} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mx-6 mt-6 border-t border-[#c5d5e6] pt-4 pb-6 sm:mx-8 sm:pb-8">
              <p className="text-sm leading-relaxed text-[#385068]">
                The cutoff mattered. When I tuned it for each model on labeled validation data, the gap in mean test F1 fell from 0.484 to 0.0047.
              </p>
              <a
                href="/research/phishing-url-detection.pdf"
                className="mt-4 inline-flex min-h-7 items-center gap-1.5 rounded-sm text-sm font-semibold text-[#174f93] underline decoration-[#91b3d9] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                Read my research paper (PDF) <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
