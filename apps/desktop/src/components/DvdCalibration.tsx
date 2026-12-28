import { useState } from "react";
import { dvdGeometry, type DvdCalibration as Measurements } from "@holodisc/optical/dvd";
import { useI18n } from "../lib/i18n";

type Settings = { dvdCalibration?: Measurements; dvdContrast?: boolean };

export function DvdCalibration({ value, onChange }: {
  value: Settings;
  onChange: (patch: Settings) => void;
}) {
  const { t } = useI18n();
  const applied = value.dvdCalibration;
  const [radius, setRadius] = useState(applied?.innerRadiusMm.toString() ?? "");
  const [pitch, setPitch] = useState(applied?.trackPitchUm.toString() ?? "");
  const measurements = { innerRadiusMm: Number(radius), trackPitchUm: Number(pitch) };
  let valid = true;
  try { dvdGeometry(measurements); } catch { valid = false; }

  return <details className="burn-cal-block" open={Boolean(applied || value.dvdContrast)}>
    <summary>{t("DVD calibration")}</summary>
    <label className="checkbox-row">
      <input type="checkbox" checked={Boolean(value.dvdContrast)}
        onChange={event => onChange({ dvdContrast: event.target.checked })} />
      {t("Experimental DVD contrast")}
    </label>
    <p>{t("Use only measurements from this disc batch.")}</p>
    <label>{t("Inner radius (mm)")}
      <input type="number" min="23.9" max="24.1" step="any" placeholder="23.9–24.1"
        value={radius} onChange={event => setRadius(event.target.value)} />
    </label>
    <label>{t("Track pitch (µm)")}
      <input type="number" min="0.73" max="0.75" step="any" placeholder="0.73–0.75"
        value={pitch} onChange={event => setPitch(event.target.value)} />
    </label>
    {applied && <p>{t("Measured geometry · {radius} mm · {pitch} µm", { radius: applied.innerRadiusMm, pitch: applied.trackPitchUm })}</p>}
    <div className="burn-cal-btns">
      <button type="button" className="btn btn-compact" onClick={() => {
        setRadius("");
        setPitch("");
        onChange({ dvdCalibration: undefined, dvdContrast: false });
      }}>{t("Reset")}</button>
      <button type="button" className="btn btn-compact" disabled={!valid}
        onClick={() => onChange({ dvdCalibration: measurements })}>{t("Apply")}</button>
    </div>
  </details>;
}
