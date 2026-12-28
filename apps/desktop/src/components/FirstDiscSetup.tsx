import { useLocale } from "../i18n";
import { useEffect, useRef } from "react";
import { setupCopy } from "../lib/discSetup";
import { IconDisc } from "./Icons";
import { readHistory } from "../lib/burnHistory";

const key = import.meta.env.MODE === "nightly" ? "holodisc.nightly.setup.v1" : "holodisc.setup.v1";

export function needsFirstDiscSetup() {
  try { return localStorage.getItem(key) !== "done" && readHistory().length === 0; }
  catch { return false; }
}

export function FirstDiscSetup({ finish }: { finish: (check: boolean) => void }) {
  const { t } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector<HTMLElement>(".btn-primary")?.focus();
    return () => node.close();
  }, []);
  function choose(check: boolean) {
    try { localStorage.setItem(key, "done"); } catch { /* Continue without persistence. */ }
    finish(check);
  }
  return <dialog ref={dialog} className="first-disc" aria-labelledby="first-disc-title"
    onCancel={e => { e.preventDefault(); choose(false); }}>
    <IconDisc size={44} aria-hidden="true" />
    <h2 id="first-disc-title">{t(setupCopy.welcomeTitle)}</h2>
    <p>{t(setupCopy.welcome)}</p>
    <div>
      <button type="button" className="btn" onClick={() => choose(true)}>{t("Set up my discs")}</button>
      <button type="button" className="btn btn-primary" onClick={() => choose(false)}>{t("Start designing")}</button>
    </div>
  </dialog>;
}
