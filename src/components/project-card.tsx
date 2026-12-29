import { AlignLeft, ArrowRight, ArrowUpRight, FileText, ScanLine } from "lucide-react";

import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

const cpuTimeMs = 429.5;
const packetTimings = [
  { hardware: "CPU", timeMs: cpuTimeMs, barColor: "bg-[#9ab2ca]" },
  { hardware: "NVIDIA T4 GPU", timeMs: 32.1, barColor: "bg-[#6dd3fa]" },
];

function BatchTiming() {
  return (
    <figure className="flex h-full flex-col justify-center bg-[#152d46] px-6 py-4 text-white sm:px-8">
      <figcaption className="mb-4 text-sm font-medium text-[#c3d9eb]">Time per synthetic batch</figcaption>
      <dl className="space-y-3">
        {packetTimings.map(({ hardware, timeMs, barColor }) => (
          <div key={hardware} className="grid grid-cols-[1fr_auto] items-baseline gap-x-2 gap-y-1">
            <dt className="text-sm font-semibold">{hardware}</dt>
            <dd className="contents">
              <span className="font-mono text-sm tabular-nums">{timeMs} ms</span>
              <span aria-hidden="true" className="col-span-2 h-2 rounded-sm bg-white/10">
                <span className={cn("block h-full rounded-sm", barColor)} style={{ width: `${(timeMs / cpuTimeMs) * 100}%` }} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

const documentSteps = [
  { label: "Source PDF", Icon: FileText },
  { label: "Lambda OCR", Icon: ScanLine },
  { label: "Extracted text", Icon: AlignLeft },
];

function DocumentPipeline() {
  return (
    <figure className="flex h-full items-center justify-center bg-[#e8f3f2] px-3 py-4 text-[#174a4b] sm:px-6">
      <figcaption className="sr-only">CloudCampus document processing steps</figcaption>
      <ol className="grid w-full max-w-md grid-cols-3">
        {documentSteps.map(({ label, Icon }, index) => (
          <li key={label} className="relative flex flex-col items-center gap-2.5 px-1 text-center">
            <span className="grid size-11 place-items-center rounded-xl border border-[#b3ceca] bg-[#fafdfe] shadow-[0_3px_0_#cddfdc] sm:size-14">
              <Icon aria-hidden="true" className="size-6" strokeWidth={1.6} />
            </span>
            <span className="max-w-[12ch] text-xs leading-snug font-semibold sm:text-sm">{label}</span>
            {index < documentSteps.length - 1 && (
              <ArrowRight aria-hidden="true" className="absolute top-5 -right-1.5 size-3 text-[#4f7775] sm:top-6 sm:-right-2 sm:size-4" />
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}

function ProjectMedia({ project }: { project: Project }) {
  // UniQR’s video plays in the hero. Use its screenshot here.
  if (project.video && project.id !== "uniqr") {
    return (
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
    );
  }

  if (project.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={project.image}
        alt={`${project.title} screenshot`}
        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover/tilt:scale-[1.06]"
        loading="lazy"
      />
    );
  }

  if (project.id === "packetshield") return <BatchTiming />;
  if (project.id === "cloudcampus") return <DocumentPipeline />;

  return (
    <div className="flex h-full items-end bg-[#eaf2fb] p-6 text-3xl font-semibold tracking-tight text-[#2e5985]" aria-hidden="true">
      {project.title}
    </div>
  );
}

export function ProjectCard({ project, wide }: { project: Project; wide: boolean }) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[28px] border border-border bg-white transition-shadow duration-300 hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.3)]",
        wide && "md:grid md:grid-cols-[1.25fr_1fr]"
      )}
    >
      <div className={cn("relative h-[clamp(10.5rem,26vh,14.375rem)] overflow-hidden", wide && "md:h-auto md:min-h-[min(40vh,380px)]")}>
        <div className="absolute inset-0"><ProjectMedia project={project} /></div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6 md:p-7">
        <p className="text-[13px] font-medium text-muted-foreground">{project.stack}</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{project.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed">{project.summary}</p>
        <p className="mt-2 text-[15px] leading-relaxed font-medium">{project.result}</p>
        {project.href && (
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.hrefLabel || "Open project"} for ${project.title} (opens in a new tab)`}
            className="mt-auto inline-flex min-h-10 w-fit items-center gap-1 pt-3 text-[15px] font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {project.hrefLabel || "Open project"}
            <ArrowUpRight aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </a>
        )}
      </div>
    </article>
  );
}
