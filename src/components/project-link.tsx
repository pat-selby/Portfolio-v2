"use client";

import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import "@/app/project-preview.css";

type ProjectLinkProps = { href: string; title: string; label: string };

export function ProjectLink(props: ProjectLinkProps) {
  if (props.href === "/readaloud/" || props.href === "/readaloud") {
    return <ReadAloudLink {...props} />;
  }
  return (
    <a href={props.href} target="_blank" rel="noopener noreferrer" className="pf-project-link">
      {props.label} <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

function ReadAloudLink({ href, title, label }: ProjectLinkProps) {
  const id = useId();
  const opener = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const manualCopy = useRef<HTMLInputElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");

  useEffect(() => {
    if (typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function") {
      setHost(document.body);
    }
  }, []);

  useEffect(() => {
    if (copy === "manual") {
      manualCopy.current?.focus({ preventScroll: true });
      manualCopy.current?.select();
    }
  }, [copy]);

  function launch(event: MouseEvent<HTMLAnchorElement>) {
    const modal = dialog.current;
    if (!modal || failed || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    modal.showModal();
    event.preventDefault();
    setActive(true);
    closeButton.current?.focus({ preventScroll: true });
  }

  function closed() {
    if (frame.current) frame.current.src = "about:blank";
    setActive(false);
    setCopy("idle");
    opener.current?.focus({ preventScroll: true });
  }

  function frameReady() {
    const doc = frame.current?.contentDocument;
    if (!dialog.current?.open || doc?.URL === "about:blank") return;
    if (!doc || doc.location.origin !== location.origin || !/^\/readaloud\/?$/.test(doc.location.pathname)) {
      setFailed(true);
      return;
    }
    // Keyboard events from the site inside the iframe don't bubble to the parent.
    doc.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !event.defaultPrevented && !doc.fullscreenElement &&
          !doc.querySelector("dialog[open]")) {
        event.preventDefault();
        dialog.current?.close();
      }
    });
    // Leave the preview through a real link when its footer points back to the portfolio.
    doc.addEventListener("click", (event) => {
      const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const address = new URL(anchor.href);
      if ((address.protocol === "http:" || address.protocol === "https:") &&
          (address.origin !== location.origin || !address.pathname.startsWith("/readaloud/"))) {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer");
      }
    }, true);
  }

  async function copyLink() {
    if (!opener.current) return;
    try {
      await navigator.clipboard.writeText(opener.current.href);
      if (dialog.current?.open) setCopy("copied");
    } catch {
      if (dialog.current?.open) setCopy("manual");
    }
  }

  return (
    <>
      <a ref={opener} className="pf-project-link" href={href} target="_blank" rel="noopener noreferrer"
        aria-haspopup={host && !failed ? "dialog" : undefined}
        aria-controls={host && !failed ? id : undefined} onClick={launch}>
        {label} <ArrowUpRight aria-hidden="true" />
      </a>
      {host && createPortal(
        <dialog ref={dialog} id={id} className="pf-project-preview" aria-labelledby={id + "-title"}
          onClose={closed} onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const box = event.currentTarget.getBoundingClientRect();
            if (event.clientX < box.left || event.clientX > box.right ||
                event.clientY < box.top || event.clientY > box.bottom) event.currentTarget.close();
          }}>
          <div className="pf-preview-tools">
            <strong id={id + "-title"}>{title}</strong>
            <button type="button" aria-label="Copy project link" onClick={copyLink}>
              {copy === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              <span className="pf-preview-copy-label">{copy === "copied" ? "Copied" : "Copy link"}</span>
            </button>
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={"Open " + title + " in a new tab"}>
              Open site <ArrowUpRight aria-hidden="true" />
            </a>
            <button type="button" ref={closeButton} aria-label={"Close " + title + " preview"}
              onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
          </div>
          <span className="sr-only" role="status">{copy === "copied" ? "Link copied." : ""}</span>
          {copy === "manual" && <label className="pf-preview-address">Project link
            <input ref={manualCopy} readOnly value={opener.current?.href ?? href} />
          </label>}
          {active && (failed
            ? <p className="pf-preview-unavailable">The preview could not load. <a href={href} target="_blank" rel="noopener noreferrer">Open {title} in a new tab</a>.</p>
            : <iframe ref={frame} src={href} title={title + " project website"} allowFullScreen
                onLoad={frameReady} onError={() => setFailed(true)} />)}
        </dialog>, host)}
    </>
  );
}
