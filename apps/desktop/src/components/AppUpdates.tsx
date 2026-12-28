import { useLocale } from "../i18n";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { AppUpdates, type UpdateNotice } from "../lib/appUpdates";
import { isTauriRuntime, updateBridge } from "../tauriBridge";
import { IconDownload } from "./Icons";

type Options = {
  paused: () => boolean;
  openBlocker: () => string | null;
  dirty: () => boolean;
  saveCopy: () => Promise<void>;
  notify: (notice: UpdateNotice) => void;
};

export function useAppUpdates(options: Options) {
  const [, refresh] = useReducer(value => value + 1, 0);
  const current = useRef(options);
  const mounted = useRef(false);
  const [updates] = useState(() => new AppUpdates({
    native: updateBridge,
    read(key) { try { return localStorage.getItem(key); } catch { return null; } },
    write(key, value) { try { localStorage.setItem(key, value); } catch { /* Session preferences only. */ } },
    now: Date.now,
    paused: () => !mounted.current || current.current.paused(),
    openBlocker: () => current.current.openBlocker(),
    dirty: () => current.current.dirty(),
    saveCopy: () => current.current.saveCopy(),
    changed: () => { if (mounted.current) refresh(); },
    notify: notice => current.current.notify(notice),
  }));
  useLayoutEffect(() => { current.current = options; });
  useLayoutEffect(() => {
    mounted.current = true;
    if (isTauriRuntime() && import.meta.env.MODE !== "nightly") void updates.detect();
    return () => { mounted.current = false; };
  }, [updates]);

  const blocked = options.paused();
  const checkDaily = updates.enabled && updates.daily && !blocked;
  useEffect(() => {
    if (!checkDaily) return;
    const run = () => { if (!document.hidden) void updates.run("daily"); };
    run();
    const timer = window.setInterval(run, 60 * 60 * 1000);
    window.addEventListener("focus", run);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", run);
    };
  }, [updates, checkDaily]);
  return { controller: updates, blocked, advice: updates.available ? options.openBlocker() : null };
}

export type UpdateState = ReturnType<typeof useAppUpdates>;

const paused = "Updates are paused while HoloDisc is busy.";

function updateLabel(updates: AppUpdates, t: ReturnType<typeof useLocale>["t"]) {
  if (updates.phase === "downloading" && updates.percent) return t("Downloading {v1}%", { v1: updates.percent });
  if (!updates.busy && updates.available) return t("Update to {version} and restart", { version: updates.available.version });
  return t(updates.label);
}

export function UpdateButton({ updates: { controller: updates, blocked, advice }, onActivate }: {
  updates: UpdateState;
  onActivate: () => void;
}) {
  const { t } = useLocale();
  if (!updates.showButton) return null;
  const label = updateLabel(updates, t);
  const help = advice ? t(advice) : blocked ? t(paused) : updates.busy ? label
    : t("Save changes to the Projects Library, install HoloDisc {version} and restart.", { version: updates.available!.version });
  return (
    <button
      type="button" className="sidebar-footer-btn update-button"
      title={help} aria-label={label} aria-description={help === label ? undefined : help}
      disabled={blocked || updates.busy || !!advice}
      onClick={() => { onActivate(); void updates.run("sidebar"); }}
    >
      {updates.phase === "downloading" ? (
        <svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" opacity=".22" strokeWidth="2" />
          <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            transform="rotate(-90 8 8)" pathLength="100" strokeDasharray={updates.percent + " 100"} />
        </svg>
      ) : <IconDownload size={20} aria-hidden="true" />}
    </button>
  );
}

export function UpdateSettings({ updates: { controller: updates, blocked, advice } }: { updates: UpdateState }) {
  const { t } = useLocale();
  if (!updates.enabled) return null;
  const busy = updates.busy || blocked;
  const message = advice ? t(advice) : blocked ? t(paused) : updates.busy ? updateLabel(updates, t) : updates.notice && t(updates.notice.text, updates.notice.values);
  return (
    <div className="update-settings">
      <div className="update-actions">
        <button type="button" className="btn btn-compact" disabled={busy}
          title={t("Check GitHub for a newer release without downloading it.")}
          onClick={() => void updates.run("check")}>{t("Check for Updates")}</button>
        {updates.available && !updates.busy && (
          <button type="button" className="btn btn-primary btn-compact"
            disabled={busy || !!advice}
            onClick={() => void updates.run("download")}>
            {updateLabel(updates, t)}
          </button>
        )}
        {updates.saved && (
          <button type="button" className="btn btn-compact" disabled={busy}
            onClick={() => void updates.run("reveal")}>{t(updates.revealLabel)}</button>
        )}
      </div>
      {message && <div role="status" className="update-message">{message}</div>}
      <label className="checkbox-row">
        <input type="checkbox" checked={updates.daily}
          onChange={event => updates.setDaily(event.target.checked)} />
        {t("Check for updates daily")}
      </label>
    </div>
  );
}
