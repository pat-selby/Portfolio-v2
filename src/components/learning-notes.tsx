import { ArrowUpRight, FileText } from "lucide-react";

export function LearningNotes() {
  return (
    <section
      id="notes"
      aria-labelledby="learning-notes-heading"
      className="scroll-mt-14 border-y border-border bg-[#f5f8ff] py-16 text-foreground sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl gap-9 px-5 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] md:gap-14">
        <div>
          <h2 id="learning-notes-heading" className="text-4xl font-semibold tracking-tighter md:text-5xl">
            Research.
          </h2>
          <p className="mt-4 max-w-[32ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            I study how machine learning models recognize phishing links. One question shaped how I tested mine at Mississippi State.
          </p>
        </div>

        <article className="min-w-0 border-t-2 border-[#183a62] pt-5">
          <h3 className="max-w-[25ch] text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
            Has my model seen this site before?
          </h3>
          <p className="mt-4 max-w-[61ch] leading-relaxed">
            Two different links can lead to pages on the same site. If I train a phishing detector on one and test it on the other, it might recognize the domain.
          </p>

          <figure className="my-5 border-l-2 border-[#296cb1] bg-white px-4 py-3 sm:px-5">
            <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm text-[#415570]">
              <code><strong className="font-semibold text-[#145a9d]">example.org</strong>/help</code>
              <code><strong className="font-semibold text-[#145a9d]">example.org</strong>/login</code>
            </div>
            <figcaption className="mt-2 text-sm leading-snug text-muted-foreground">
              These example links belong together when I split the data.
            </figcaption>
          </figure>

          <p className="max-w-[61ch] leading-relaxed">
            In my phishing study, I grouped links by domain before dividing the data. I checked all 86,531 test URLs. None shared a domain with the training set.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium">
            <a
              href="https://phishing-fieldnotes-patrick-selby.pescybers.chatgpt.site/paper"
              className="inline-flex min-h-11 items-center gap-1 text-[#145a9d] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Read the full study <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
            <a
              href="/research/phishing-url-detection.pdf"
              className="inline-flex min-h-11 items-center gap-1.5 text-[#415570] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <FileText aria-hidden="true" className="size-4" /> View PDF
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
