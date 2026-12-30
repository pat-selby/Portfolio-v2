export type LensKey = "general" | "cyber" | "swe";

export const profile = {
  name: "Patrick Selby",
  email: "patrickselby256@gmail.com",
  github: "https://github.com/pat-selby",
  linkedin: "https://www.linkedin.com/in/pat-selby",
  x: "https://x.com/selby_patrick05",
  instagram: "https://www.instagram.com/selbyte.pat/" as string | null,
  school: "Grambling State University",
};

export const lenses: Record<
  LensKey,
  {
    label: string;
    headline: [string, string];
    sub: string;
    resume: string;
    projects: string[];
    skills: { group: string; items: string[] }[];
  }
> = {
  general: {
    label: "General",
    headline: ["I build the tools", "I wish I had."],
    sub: "I’m a computer science student at Grambling State. I build tools that save people time, and I’m learning how AI can help developers catch security problems early.",
    resume: "/resume/patrick-selby-resume-swe.pdf",
    projects: ["readaloud", "casebook", "uniqr", "release-trust", "packetshield", "scansafe", "kairo", "cloudcampus", "risk", "linux-ir"],
    skills: [
      { group: "Languages", items: ["Python", "C++20", "TypeScript", "SQL", "Bash", "Kotlin"] },
      { group: "Security", items: ["MITRE ATT&CK", "Log correlation", "STRIDE", "Wireshark", "HMAC", "TLS/mTLS"] },
      { group: "Systems", items: ["CUDA", "PyTorch", "Multithreading", "Linux", "AWS S3, Lambda, IAM"] },
    ],
  },
  cyber: {
    label: "Cyber",
    headline: ["I want to know", "what’s in that link."],
    sub: "With ScanSafe, I built a way to check where a QR code leads before opening it. Now I’m studying what phishing detectors learn from the links we label.",
    resume: "/resume/patrick-selby-resume-cyber.pdf",
    projects: ["casebook", "scansafe", "release-trust", "cloudcampus", "linux-ir", "risk"],
    skills: [
      { group: "Security", items: ["MITRE ATT&CK", "Log correlation", "Incident triage", "STRIDE", "Isolation Forest", "Runbooks"] },
      { group: "Network & crypto", items: ["Wireshark", "MQTT", "HMAC", "TLS/mTLS", "Per-device certificates"] },
      { group: "Systems & cloud", items: ["Python", "Bash", "Kotlin", "Linux", "Windows Server", "AWS S3, Lambda, IAM"] },
    ],
  },
  swe: {
    label: "SWE",
    headline: ["I make everyday", "tasks easier."],
    sub: "I made UniQR so I could read a QR code without reaching for my phone. With CloudCampus, I used OCR to spare someone the work of retyping a document.",
    resume: "/resume/patrick-selby-resume-swe.pdf",
    projects: ["readaloud", "release-trust", "uniqr", "casebook", "packetshield", "cloudcampus", "kairo"],
    skills: [
      { group: "Languages", items: ["Python", "C++20", "TypeScript", "SQL"] },
      { group: "Apps & data", items: ["React", "PostgreSQL", "OpenCV"] },
      { group: "Systems & quality", items: ["Multithreading", "CUDA", "PyTorch", "pytest", "CMake", "CTest", "GitHub Actions CI"] },
    ],
  },
};

export type Project = {
  id: string;
  title: string;
  stack: string;
  summary: string;
  result: string;
  image?: string;
  video?: string;
  videoOnClick?: boolean;
  href?: string;
  hrefLabel?: string;
};

export const projects: Project[] = [
  {
    id: "readaloud",
    title: "ReadAloud",
    stack: "Python · PySide6 · SQLite",
    summary: "I built ReadAloud for my church media team. When a preacher calls out a Bible verse, the app finds it and puts it on the congregation’s screen.",
    result: "The team can run it offline, preview the next reading, and change verses from a floating microphone control.",
    image: "/assets/readaloud-studio.webp",
    href: "https://readaloud-studio.higgsfield.app/",
    hrefLabel: "Visit ReadAloud",
  },
  {
    id: "casebook",
    title: "CloudTrail Casebook",
    stack: "Python · SQLite · AWS CloudTrail",
    summary: "Did an AWS permission change go through after someone was denied? I built Casebook so an analyst can follow the attempts in order.",
    result: "Each finding points back to the audit events that support it.",
    href: "https://github.com/pat-selby/cloudtrail-casebook",
    hrefLabel: "Code and sample case",
  },
  {
    id: "release-trust",
    title: "Release Trust Check",
    stack: "Python · Software supply chain",
    summary: "A file can have a valid signature and still come from the wrong branch. I built an offline check for developers deciding what to ship.",
    result: "It checks the file and its signed build record against the release team’s approval.",
    href: "https://github.com/pat-selby/release-trust-check",
    hrefLabel: "Code and demo",
  },
  {
    id: "uniqr",
    title: "UniQR",
    stack: "Windows desktop tool",
    summary: "When a QR code shows up in a lecture slide or a browser window, I want to read it right there. I built UniQR for that.",
    result: "Scans QR codes directly from my Windows screen.",
    video: "/assets/uniqr-demo.mp4",
    image: "/assets/uniqr.webp",
    href: "https://github.com/pat-selby/uniqr",
    hrefLabel: "Code",
  },
  {
    id: "packetshield",
    title: "PacketShield",
    stack: "C++20 · CUDA · CMake · CTest",
    summary: "I wanted to know if a GPU really helps packet inspection. So I wrote CUDA signature-matching kernels and ran them against a CPU baseline.",
    result: "The CPU and GPU agreed on every verdict in the synthetic batch.",
    href: "https://github.com/pat-selby/packetshield-agentic",
    hrefLabel: "Code",
  },
  {
    id: "scansafe",
    title: "ScanSafe",
    stack: "Python · Flask · Kotlin",
    summary: "QR codes can hide phishing links. ScanSafe scores a URL without sending it to an outside service: 22 rules, under 5 ms.",
    result: "85% commodity phishing, 30% sophisticated attacks, about 8% false positives on 28 URLs.",
    image: "/assets/scansafe_app.webp",
    href: "https://github.com/pat-selby/scan-safe",
    hrefLabel: "Code",
  },
  {
    id: "kairo",
    title: "Kairo",
    stack: "Team project · React fixes",
    summary: "A team hackathon build: a workspace for planning and running research experiments. I fixed React issues in three areas and prepared the manual-plan demo.",
    result: "2nd place at Grambling's Hacktoberfest Hack Day with a 4-person team.",
    // Team demo video (69 s, 28 MB): loads only when someone presses play.
    video: "/assets/kairo-demo.mp4",
    image: "/assets/kairo-preview.webp",
    videoOnClick: true,
    href: "https://github.com/Alanperry1/Kario",
    hrefLabel: "Team repo",
  },
  {
    id: "cloudcampus",
    title: "CloudCampus",
    stack: "Python · AWS S3 · Lambda · IAM",
    summary: "Student paperwork, without the retyping. An S3 upload triggers a Lambda that pulls out the text, under an IAM role that touches only what it needs.",
    result: "50+ PDFs processed. A 3-hour manual workflow now takes under 30 minutes.",
    href: "https://github.com/pat-selby/cloudcampus-serverless-document-pipeline",
    hrefLabel: "Code",
  },
  {
    id: "risk",
    title: "Risk assessment lab",
    stack: "Asset inventory · Data classification",
    summary: "Inventoried a simulated organization's assets and ranked risks by likelihood and impact.",
    result: "5+ security controls prioritized.",
    image: "/assets/risk_assessment.webp",
    href: "https://github.com/pat-selby/bayoucare-risk-classification-lab",
    hrefLabel: "Code",
  },
  {
    id: "linux-ir",
    title: "Linux incident lab",
    stack: "auditd · ausearch · Linux",
    summary: "Traced changes to protected files with auditd watch rules and an ausearch timeline.",
    result: "Responsible process found, with 3 ranked control recommendations.",
    image: "/assets/incident_response.webp",
    href: "https://github.com/pat-selby/pineridge-incident-response-lab",
    hrefLabel: "Code",
  },
];

export const pick = <T extends { id: string }>(list: T[], ids: string[]) =>
  ids.map((id) => list.find((x) => x.id === id)).filter((x): x is T => Boolean(x));
