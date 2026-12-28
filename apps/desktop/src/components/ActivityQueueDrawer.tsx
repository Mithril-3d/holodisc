import { burnPhase, formatBurnEta, formatDriveRates } from "../lib/burnRates";
import { useI18n } from "../lib/i18n";
import type { PrintQueueControls } from "../lib/printQueue";
import { useEffect, useState } from "react";
import type { BurnProgress, OpticalDrive } from "../tauriBridge";
import {
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconClose,
  IconDisc,
  IconEject,
  IconSparkles,
  IconWarning,
} from "./Icons";

export type QueueJobKind = "burn" | "isoExport" | "meshImport" | "photo3D" | "ai3D";
export type QueueJobStatus = "queued" | "running" | "done" | "failed" | "cancelled";

export interface StudioQueueJob {
  id: string;
  kind: QueueJobKind;
  title: string;
  detail: string;
  status: QueueJobStatus;
  progress: number; // 0..100
  createdAt: number;
  error?: string;
}

interface ActivityQueueDrawerProps {
  printQueue: PrintQueueControls;
  burnVisible: boolean;
  burnProjectTitle: string;
  burnProgress: BurnProgress | null;
  burnBusyMessage: string | null;
  burnDrive: OpticalDrive | null;
  coveredEndMm: number;
  jobs: StudioQueueJob[];
  onOpenBurnVisualizer: () => void;
  onCancelBurn: () => void;
  onEjectDrive: () => void;
  onDismissBurn: () => void;
  onCancelJob: (id: string) => void;
  onDismissJob: (id: string) => void;
  onClearFinishedJobs: () => void;
}

export function formatElapsedClock(secs: number): string {
  const whole = Math.max(0, Math.floor(secs));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return m > 0 ? `${m}m ${s.toString().padStart(2, "0")}s` : `${s}s`;
}

export function ActivityQueueDrawer({
  printQueue,
  burnVisible,
  burnProjectTitle,
  burnProgress,
  burnBusyMessage,
  burnDrive,
  coveredEndMm,
  jobs,
  onOpenBurnVisualizer,
  onCancelBurn,
  onEjectDrive,
  onDismissBurn,
  onCancelJob,
  onDismissJob,
  onClearFinishedJobs,
}: ActivityQueueDrawerProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [tick, setTick] = useState(0);

  const hasBurnSession = burnVisible && (burnProgress !== null || burnBusyMessage !== null);
  const burnCompleted = burnProgress?.stage === "completed";
  const burnFailed = burnProgress?.stage === "failed";
  const burnCancelled = burnProgress?.stage === "cancelled";
  const burnActive =
    hasBurnSession &&
    (burnBusyMessage !== null ||
      (burnProgress !== null && !["completed", "cancelled", "failed"].includes(burnProgress.stage)));
  const waiting = printQueue.jobs.filter(job => job.id !== printQueue.activeId);
  const next = waiting[0];
  const showNext = !!next && !burnActive;
  const countdown = printQueue.countdown;
  const queuedCount = t("{count} queued", { count: waiting.length });

  const activeJobsCount = jobs.filter((j) => j.status === "queued" || j.status === "running").length;
  const finishedJobsCount = jobs.filter(
    (j) => j.status === "done" || j.status === "failed" || j.status === "cancelled",
  ).length;

  useEffect(() => {
    if (!burnActive && activeJobsCount === 0) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [burnActive, activeJobsCount]);

  if (!hasBurnSession && !next && jobs.length === 0) return null;

  const isVirtual = burnProgress?.isVirtual ?? burnDrive?.isVirtual ?? false;
  const { preparing, percent: burnPct } = burnPhase(burnProgress);
  const primaryJob = jobs.find((j) => j.status === "running") ?? jobs.find((j) => j.status === "queued") ?? jobs[0];

  const headerPct = showNext ? (countdown === null ? 0 : countdown * 10)
    : hasBurnSession ? burnPct : (primaryJob?.progress ?? 0);
  const headerIsActive = burnActive || activeJobsCount > 0 || showNext;
  const headerCompleted =
    !headerIsActive &&
    ((hasBurnSession && burnCompleted) || (!hasBurnSession && primaryJob?.status === "done"));
  const headerFailed =
    !headerIsActive &&
    ((hasBurnSession && burnFailed) || (!hasBurnSession && primaryJob?.status === "failed"));

  const burnTitle = (() => {
    const name = burnProjectTitle || "HOLODISC";
    if (burnCompleted) return `${t(isVirtual ? "Dry-Run Done" : "Burn Done")} · ${name}`;
    if (burnFailed) return `${t(isVirtual ? "Dry Run Failed" : "Burn Failed")} · ${name}`;
    if (burnCancelled) return `${t(isVirtual ? "Dry Run Cancelled" : "Burn Cancelled")} · ${name}`;
    if (burnBusyMessage || preparing) return `${t("Preparing")} · ${name}`;
    return `${t(isVirtual ? "Dry-Run" : "Burning")} · ${name}`;
  })();

  const eta = formatBurnEta(burnProgress);
  const rates = !isVirtual && formatDriveRates(burnProgress);
  const totalQueuedOther = waiting.length + (hasBurnSession ? jobs.length : Math.max(0, jobs.length - 1));
  const headerTitle = showNext ? next.title : hasBurnSession ? burnTitle : (primaryJob?.title ?? t("Activity Queue"));
  const headerSubtitle = (() => {
    void tick;
    if (showNext) {
      if (countdown !== null) return `${t("Prints in {secs} s", { secs: countdown })} · ${queuedCount}`;
      if (printQueue.status.startsWith("Auto paused")) return `${queuedCount} · ${t("Auto paused")}`;
      if (expanded) return queuedCount;
      return [queuedCount, printQueue.auto ? t("Auto on") : t("Auto off"), printQueue.status].filter(Boolean).join(" · ");
    }
    if (hasBurnSession) {
      if (burnCompleted && burnProgress) return formatElapsedClock(burnProgress.elapsedSecs);
      if (burnBusyMessage) return burnBusyMessage;
      if (preparing) return burnProgress?.message;
      if (burnFailed || burnCancelled) return burnProgress?.message ?? t("Stopped");
      const parts = [`${burnPct}%`];
      if (eta) parts.push(eta);
      else if (burnProgress?.message) parts.push(burnProgress.message);
      if (totalQueuedOther > 0) parts.push(t("+{count} in queue", { count: totalQueuedOther }));
      return parts.join(" · ");
    }
    if (!primaryJob) return "";
    const parts = [primaryJob.detail];
    if (primaryJob.status === "running" && primaryJob.progress > 0) {
      parts.unshift(`${Math.round(primaryJob.progress)}%`);
    }
    if (totalQueuedOther > 0) parts.push(t("+{count} more", { count: totalQueuedOther }));
    return parts.join(" · ");
  })();

  const radiusMm = Math.min(coveredEndMm, burnProgress?.radiusMm ?? 24.0);
  const dashArray = 62.83; // 2 * PI * 10
  const dashOffset = dashArray * (1 - Math.max(headerIsActive ? 0.06 : 0, headerPct / 100));

  return (
    <aside
      className={`queue-drawer ${expanded ? "queue-drawer-expanded" : ""} ${headerCompleted ? "queue-drawer-ok" : ""} ${headerFailed ? "queue-drawer-err" : ""}`}
      aria-label={t("Activity and Burn Queue")}
    >
      {/* Collapsed Header Capsule */}
      <div className="queue-drawer-header">
        <button
          type="button"
          className="queue-header-main"
          onClick={() => {
            if (hasBurnSession && !showNext) onOpenBurnVisualizer();
            else setExpanded((v) => !v);
          }}
          title={hasBurnSession && !showNext ? t("Open Burn Visualizer") : headerSubtitle}
          aria-expanded={hasBurnSession && !showNext ? undefined : expanded}
        >
          <span className="queue-ring-gauge" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 26 26">
              <circle
                cx="13"
                cy="13"
                r="10"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="2.4"
              />
              <circle
                cx="13"
                cy="13"
                r="10"
                fill="none"
                stroke={headerCompleted ? "var(--success)" : headerFailed ? "var(--danger)" : "var(--accent)"}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 13 13)"
              />
            </svg>
            <span
              className="queue-ring-icon"
              style={{
                color: headerCompleted ? "var(--success)" : headerFailed ? "var(--danger)" : "var(--accent)",
              }}
            >
              {headerCompleted ? (
                <IconCheck size={11} />
              ) : headerFailed ? (
                <IconWarning size={11} />
              ) : (
                <IconDisc size={11} />
              )}
            </span>
          </span>

          <span className="queue-header-copy">
            <span className="queue-header-title">{headerTitle}</span>
            <span className="queue-header-sub" role={showNext ? "status" : undefined}>{headerSubtitle}</span>
          </span>
        </button>

        {countdown !== null && (
          <button type="button" className="btn btn-compact queue-cancel-countdown"
            title={t("Cancel countdown and turn off Auto")} onClick={printQueue.cancelCountdown}>
            {t("Cancel")}
          </button>
        )}
        <button
          type="button"
          className="queue-icon-btn"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? t("Collapse queue") : t("Expand queue")}
          title={expanded ? t("Collapse queue") : t("Expand queue")}
        >
          {expanded ? <IconChevronUp size={11} /> : <IconChevronDown size={11} />}
        </button>

        {!headerIsActive && (
          <button
            type="button"
            className="queue-icon-btn"
            onClick={() => {
              if (hasBurnSession) onDismissBurn();
              if (finishedJobsCount > 0) onClearFinishedJobs();
            }}
            aria-label={t("Dismiss completed queue items")}
            title={t("Dismiss")}
          >
            <IconClose size={10} />
          </button>
        )}
      </div>

      {/* Expanded Queue Drawer Body */}
      {expanded && (
        <div className="queue-drawer-body">
          {(next || hasBurnSession) && (
            <div className="print-queue-panel">
              {next && (
                <>
                  <div className="queue-row-top">
                    <label className="print-queue-toggle"
                      title={printQueue.autoHint ?? t("Print the next design 10 seconds after a compatible blank disc is detected.")}>
                      <input type="checkbox" role="switch" checked={printQueue.auto}
                        disabled={!printQueue.auto && !printQueue.canAuto}
                        onChange={event => printQueue.setAuto(event.target.checked)} />
                      {t("Auto")}
                    </label>
                    <span className="print-queue-status" title={printQueue.status}>
                      {burnActive ? queuedCount : countdown !== null ? null : printQueue.status.replace(/^Auto paused\. /, "") || (next.isVirtual ? t("Virtual drive") : "")}
                    </span>
                  </div>
                  <ol className="print-queue-list" aria-label={t("Queued designs")}>
                    {waiting.map(job => (
                      <li key={job.id} className="queue-job-top">
                        <div className="queue-header-copy">
                          <span className="queue-header-title" title={job.title}>{job.title}</span>
                          <span className="queue-header-sub" title={job.driveName}>
                            {{ bdr: "BD-R", dvdr: "DVD±R", cdr700: "CD-R/RW" }[job.format]}
                            {" · "}{job.speed === "max" ? t("Max") : job.speed.slice(1) + "×"} · {job.driveName}
                          </span>
                        </div>
                        <button type="button" className="queue-icon-btn"
                          aria-label={t("Remove {title} from queue", { title: job.title })} title={t("Remove from queue")}
                          onClick={() => printQueue.remove(job.id)}>
                          <IconClose size={11} />
                        </button>
                      </li>
                    ))}
                  </ol>
                </>
              )}
              <div className="queue-actions-row">
                <button type="button" className="btn btn-compact" disabled={!printQueue.canAdd}
                  title={printQueue.addHint} onClick={() => printQueue.add()}>
                  {t("Add Current Design")}
                </button>
                {showNext && countdown === null && !printQueue.auto && (
                  <button type="button" className="btn btn-compact btn-primary" disabled={!printQueue.canPrint}
                    onClick={printQueue.printNext}>
                    {t(next.isVirtual ? "Dry Run Next" : "Print Next")}
                  </button>
                )}
              </div>
            </div>
          )}
          {hasBurnSession && (
            <div className="queue-burn-card">
              <div className="queue-row-top">
                <span className="queue-stage-label">
                  {burnBusyMessage ?? burnProgress?.message ?? t("Preparing burn…")}
                </span>
                {eta && <span className="queue-eta">{eta}</span>}
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${burnCompleted ? "progress-fill-ok" : burnFailed ? "progress-fill-err" : ""}`}
                  style={{ width: `${burnPct}%` }}
                />
              </div>

              <div className="queue-meta-row">
                {!preparing && <span>
                  r {radiusMm.toFixed(1)} / {coveredEndMm.toFixed(1)} mm
                </span>}
                <span>
                  {preparing && burnProgress ? formatElapsedClock(burnProgress.elapsedSecs) : burnProgress
                    ? `${burnProgress.speedMbS.toFixed(1)} MiB/s · ${formatElapsedClock(burnProgress.elapsedSecs)}`
                    : t("Starting…")}
                </span>
              </div>

              {rates && <div className="queue-meta-row">{rates}</div>}
              <div className="queue-actions-row">
                <button
                  type="button"
                  className="btn btn-primary btn-compact"
                  style={{ flex: 1 }}
                  onClick={onOpenBurnVisualizer}
                >
                  <IconSparkles size={12} />
                  <span>{t("Open Visualizer")}</span>
                </button>
                {burnActive ? (
                  <button
                    type="button"
                    className="btn btn-danger btn-compact"
                    onClick={onCancelBurn}
                  >
                    {t("Stop")}
                  </button>
                ) : burnCompleted && !isVirtual && !burnProgress?.ejected && countdown === null ? (
                  <button type="button" className="btn btn-compact" onClick={onEjectDrive}>
                    <IconEject size={12} />
                    <span>{t("Eject")}</span>
                  </button>
                ) : (
                  <button type="button" className="btn btn-compact" onClick={onDismissBurn}>
                    {t("Clear")}
                  </button>
                )}
              </div>
            </div>
          )}

          {jobs.length > 0 && (
            <div className="queue-jobs-section">
              <div className="queue-section-bar">
                <span>{t("Generations & Tasks ({count})", { count: jobs.length })}</span>
                {finishedJobsCount > 0 && (
                  <button
                    type="button"
                    className="queue-clear-link"
                    onClick={onClearFinishedJobs}
                  >
                    {t("Clear done")}
                  </button>
                )}
              </div>

              <div className="queue-jobs-list">
                {jobs.map((job) => (
                  <div key={job.id} className="queue-job-item">
                    <div className="queue-job-top">
                      <span className={`queue-job-dot queue-job-dot-${job.status}`} />
                      <span className="queue-job-title">{job.title}</span>
                      {job.status === "running" || job.status === "queued" ? (
                        <button
                          type="button"
                          className="queue-job-x"
                          onClick={() => onCancelJob(job.id)}
                          title={t("Cancel task")}
                          aria-label={t("Cancel {title}", { title: job.title })}
                        >
                          <IconClose size={10} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="queue-job-x"
                          onClick={() => onDismissJob(job.id)}
                          title={t("Dismiss")}
                          aria-label={t("Dismiss {title}", { title: job.title })}
                        >
                          <IconClose size={10} />
                        </button>
                      )}
                    </div>
                    <div className="queue-job-detail">
                      <span>{job.error ? job.error : job.detail}</span>
                      {job.status === "running" && <span>{Math.round(job.progress)}%</span>}
                    </div>
                    {(job.status === "running" || job.status === "queued") && (
                      <div className="progress-track queue-job-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${job.status === "queued" ? 12 : Math.max(8, job.progress)}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
