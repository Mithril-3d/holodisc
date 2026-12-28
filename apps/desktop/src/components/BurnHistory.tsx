import { useLocale } from "../i18n";
import { useEffect, useId, useState } from "react";
import { guidance, outcomes, readHistory, saveHistory, type Outcome, type Receipt } from "../lib/burnHistory";
import { burnReportUrl, shareableBurnDetails } from "../lib/burnReportLink";
import { printCheckCopy, readPrint, type Print } from "../lib/printCheck";
import { PrintCheckDialog } from "./PrintCheckDialog";
import { openExternalUrl } from "../tauriBridge";
import { IconArrowUpRight, IconCheck, IconChevronDown, IconCopy } from "./Icons";

function useHistory() {
  const [records, setRecords] = useState(readHistory);
  useEffect(() => {
    const refresh = () => setRecords(readHistory());
    window.addEventListener("holodisc-history", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("holodisc-history", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return records;
}

type ReportProps = {
  report: string;
  fixedResult?: "failed" | "rings";
  format?: Receipt["format"];
};

// Keep the stored names stable for earlier Studio receipts.
const labels: Record<Outcome, string> = {
  "Clear image": "Clear image",
  "Only rings": "Rings only",
  "No image": "No image",
  "Curved lines": "Distorted image",
  Ghosting: "Double image",
};

function ResultDisc({ outcome }: { outcome: Outcome }) {
  return <span className="burn-result-disc" aria-hidden="true">
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor">
      {outcome === "Only rings" ? [16, 21, 26, 31, 36].map(r => <circle key={r} cx="40" cy="40" r={r} strokeWidth="1.6" />) :
        outcome === "Curved lines" ? <path strokeWidth="3.5" strokeLinejoin="round" d="M18 18Q40 35 62 18Q45 40 62 62Q40 45 18 62Q35 40 18 18Z" /> :
        outcome !== "No image" && <g strokeWidth="3.5">
          {outcome === "Ghosting" && <rect x="22" y="22" width="44" height="44" rx="3" opacity=".7" />}
          <rect x={outcome === "Ghosting" ? 14 : 18} y={outcome === "Ghosting" ? 14 : 18} width="44" height="44" rx="3" />
        </g>}
    </svg>
  </span>;
}

function Details({ record, report, fixedResult, format }: ReportProps & { record?: Receipt }) {
  const { t } = useLocale();
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  const [error, setError] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [include, setInclude] = useState(true);
  const [review, setReview] = useState(false);
  const [checking, setChecking] = useState<Print | null>(null);
  const previewId = useId();
  const [localChoice, setLocalChoice] = useState<Outcome>();
  const safe = shareableBurnDetails(report);
  const failed = fixedResult === "failed" || /^Error: /m.test(safe);
  const choice = failed ? undefined : fixedResult === "rings" ? "Only rings" :
    record && !error ? record.outcome : localChoice;
  const text = choice ? safe + "\nVisible result: " + choice : safe;
  const offerChoice = !fixedResult && !failed && (record?.completed ?? !!safe);
  function choose(item: Outcome) {
    const outcome = choice === item ? undefined : item;
    setStatus("ready");
    setLocalChoice(outcome);
    if (record) setError(!saveHistory(readHistory().map(item => item.id === record.id ? { ...item, outcome } : item)));
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch { setStatus("manual"); }
  }
  async function open() {
    setOpenError(false);
    try { await openExternalUrl(burnReportUrl(include ? safe : "", choice, failed)); }
    catch { setOpenError(true); }
  }
  const print = choice === "Curved lines" && offerChoice ? readPrint(record?.id) : null;
  const tip = offerChoice && !print && guidance(record?.format ?? format ?? "bdr", choice);
  return <div className="burn-cal-block burn-report">
    {offerChoice && <fieldset className="burn-results">
      <legend>{t("What do you see?")}</legend>
      <div className="burn-result-options">
        {outcomes.map(item => <button key={item} type="button" aria-pressed={choice === item} onClick={() => choose(item)}>
          <ResultDisc outcome={item} />
          <span>{t(labels[item])}</span>
          {choice === item && <IconCheck size={14} aria-hidden="true" />}
        </button>)}
      </div>
    </fieldset>}
    {print && <div className="print-check-offer">
      <span className="burn-caption">{t("A photo of the disc shows HoloDisc what went wrong.")}</span>
      <button type="button" className="btn btn-primary" onClick={() => setChecking(print)}>{t(printCheckCopy.open)}</button>
    </div>}
    {checking && <PrintCheckDialog print={checking} onClose={() => setChecking(null)} />}
    {tip && <span className="burn-caption" role="status">{t(tip)}</span>}
    {error && <span role="alert">{t("Couldn’t save feedback on this device.")}</span>}
    {safe && <>
      <div className="burn-report-options">
        <label>
          <input type="checkbox" checked={include} onChange={event => {
            setInclude(event.target.checked);
            setStatus("ready");
          }} />
          {t("Include burn details")}
        </label>
        {include && <button type="button" aria-expanded={review} aria-controls={previewId}
          onClick={() => setReview(!review)}>
          {t("Review burn report")} <IconChevronDown aria-hidden="true" />
        </button>}
      </div>
      {include && <pre id={previewId} hidden={!review} tabIndex={0}>{safe}</pre>}
    </>}
    <div className="burn-report-actions">
      <button type="button" className={print ? "btn" : "btn btn-primary"} onClick={open}>
        {t("Open report")} <IconArrowUpRight size={14} />
      </button>
      {include && safe && <button type="button" className="btn" onClick={copy} aria-live="polite">
        <IconCopy size={14} />{status === "copied" ? t("Details copied") : t("Copy burn details")}
      </button>}
    </div>
    <span className="burn-caption">{t("This opens a private draft in your browser. You can add a photo or video before sending.")}</span>
    {openError && <span role="alert">{t("Couldn’t open your browser.")} {include && safe ? t("Copy the details and visit holodisc.app/report.") : t("Visit holodisc.app/report.")}</span>}
    {include && status === "manual" && <textarea readOnly aria-label={t("Burn details")} style={{ width: "100%" }}
      value={text} rows={6} onFocus={e => e.currentTarget.select()} />}
  </div>;
}

export function BurnDetails({ historyId, report, ...props }: ReportProps & { historyId?: string | null }) {
  const { t } = useLocale();
  const record = useHistory().find(item => item.id === historyId);
  return <>
    {historyId === null && <span role="alert">{t("Couldn’t save burn history on this device.")}</span>}
    <Details key={historyId} record={record} report={record?.report ?? report} {...props} />
  </>;
}

export function BurnHistory() {
  const { t, language } = useLocale();
  const records = useHistory();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  return <div className="settings-group">
    <h3>{t("Burn history")}</h3>
    <div className="burn-caption">{t("Last 50 burns · Stored locally")}</div>
    {!records.length ? <>
      <span className="burn-caption">{t("No burns yet.")}</span>
      <Details report="" />
    </> : <>
      {records.map(record => <details className="burn-cal-card" key={record.id}>
        <summary style={{ cursor: "pointer" }}>
          {new Date(record.when).toLocaleString(language)} · {{ bdr: "BD-R", dvdr: "DVD", cdr700: "CD" }[record.format]} · {record.completed ? t("Completed") : t("Stopped")}
        </summary>
        {record.report.split("\n").filter(line => line.startsWith("Error:")).map((line, index) =>
          <span key={index} className="burn-caption" role="status">{line}</span>)}
        <Details record={record} report={record.report} />
      </details>)}
      <div className="burn-cal-btns">
        {confirm && <button className="btn btn-compact" type="button" onClick={() => setConfirm(false)}>{t("Cancel")}</button>}
        <button className="btn btn-compact" type="button" onClick={() => {
          if (!confirm) return setConfirm(true);
          setError(!saveHistory([]));
          setConfirm(false);
        }}>{confirm ? t("Delete all burn history") : t("Clear history")}</button>
        {error && <span role="alert">{t("Couldn’t clear burn history.")}</span>}
      </div>
    </>}
  </div>;
}
