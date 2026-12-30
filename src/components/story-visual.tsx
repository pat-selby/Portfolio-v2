import { CircleCheck, CircleX, Fingerprint, Link2, Scan } from "lucide-react";
import type { CSSProperties } from "react";

import styles from "./story-visual.module.css";

export type StoryScene = "scansafe" | "fraud" | "retrieval" | "phishing" | "casebook";

function ScanScene() {
  return (
    <div className={styles.scanRig}>
      <div className={styles.qrPaper}>
        <div className={styles.paperBrand}><Scan /> ScanSafe</div>
        <div className={styles.qrFrame}>
          <i className={styles.beam} />
        </div>
        <div className={styles.stubLine} />
      </div>
      <div className={styles.linkSlip}><Link2 /> patrickselby.vercel.app</div>
    </div>
  );
}

function FraudScene() {
  return (
    <div className={styles.receiptAssembly}>
      <div className={styles.receiptBacking} />
      <div className={styles.receipt}>
        <div className={styles.receiptHeading}><Fingerprint /> Transaction</div>
        <div className={styles.receiptRules}><i /><i /><i /></div>
        <div className={styles.barcode} />
      </div>
      <span className={styles.reviewStamp}>Flag for review</span>
    </div>
  );
}

function RetrievalScene() {
  return (
    <div className={styles.archive}>
      <div className={styles.sourceBack}><span>Threat intelligence</span></div>
      <div className={styles.sourceFront}>
        <span>Source passage</span>
        <div className={styles.passageLines}><i /><i /><i /></div>
      </div>
      <div className={styles.excerpt}>
        <span className={styles.quoteMark}>“</span>
        <div className={styles.excerptLines}><i /><i /></div>
        <span>Context for the model</span>
      </div>
    </div>
  );
}

const recall = [
  { method: "Positive-unlabeled", value: 41.3, accent: "#91b8ff" },
  { method: "Supervised", value: 2.4, accent: "#ffffff" },
];

function RecallScene() {
  return (
    <div className={styles.instrument}>
      <div className={styles.instrumentTitle}>Phishing recall <span>Cutoff 0.5</span></div>
      <div className={styles.dials}>
        {recall.map(({ method, value, accent }) => (
          <div key={method} className={styles.dialGroup} style={{ "--value": `${value}%`, "--accent": accent } as CSSProperties}>
            <div className={styles.dial}><b>{value}<small>%</small></b></div>
            <span>{method}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const policyEvents = [
  { time: "09:00", outcome: "Denied", Icon: CircleX },
  { time: "09:09", outcome: "Denied", Icon: CircleX },
  { time: "09:15", outcome: "Succeeded", Icon: CircleCheck },
];

function CasebookScene() {
  return (
    <div className={styles.caseFolder}>
      <span className={styles.caseTab}>Fictional AWS case</span>
      <div className={styles.caseSheet}>
        <div className={styles.caseHeading}><strong>AttachRolePolicy</strong><span>UTC</span></div>
        <ol className={styles.eventList}>
          {policyEvents.map(({ time, outcome, Icon }) => (
            <li key={time} data-outcome={outcome}>
              <time dateTime={time}>{time}</time>
              <span><Icon /> {outcome}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const scenes = {
  scansafe: { Art: ScanScene, description: "A scanning light passes over a QR code and reveals the link to Patrick’s portfolio for a local check." },
  fraud: { Art: FraudScene, description: "An illustrated transaction receipt receives a stamp flagging it for review." },
  retrieval: { Art: RetrievalScene, description: "A source passage lifts from a stack of threat intelligence documents and becomes context for the language model." },
  phishing: { Art: RecallScene, description: "After hiding half of the training phishing labels, positive-unlabeled learning caught 41.3% of phishing links on held-out domains. Supervised learning caught 2.4% at the same 0.5 cutoff." },
  casebook: { Art: CasebookScene, description: "In CloudTrail Casebook’s fictional AWS case, the same policy attachment was denied at 09:00 and 09:09 UTC and succeeded at 09:15 UTC." },
};

export function StoryVisual({ scene }: { scene: StoryScene }) {
  const { Art, description } = scenes[scene];
  return (
    <div key={scene} className={styles.plate} data-scene={scene} role="img" aria-label={description}>
      <div className={styles.stage} aria-hidden="true"><Art /></div>
    </div>
  );
}
