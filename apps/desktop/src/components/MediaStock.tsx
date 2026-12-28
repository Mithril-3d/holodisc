import { useState } from "react";
import { CD_EFFECT_LABEL } from "@holodisc/optical/cd";
import { isBdPreset } from "../lib/driveProfiles";
import { useI18n } from "../lib/i18n";
import type { MediaPreset } from "../lib/studioTypes";

export function MediaStock({ value, onChange, disabled, inspector }: {
  value: MediaPreset;
  onChange: (stock: MediaPreset) => void;
  disabled?: boolean;
  inspector?: boolean;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<string | null>(null);
  const custom = value.includes(",");
  const valid = draft?.includes(",") && isBdPreset(draft);
  return (
    <div>
      <div className={inspector ? "inline-control-row" : "burn-drive-row"}>
        <span className="inline-label">{t("Media Stock")}</span>
        <select
          aria-label={inspector ? t("Media Stock Preset") : t("Media Stock")}
          className={inspector ? "inline-select" : undefined}
          style={inspector ? undefined : { flex: 1 }}
          value={value}
          disabled={disabled}
          onChange={event => {
            if (event.target.value === "custom") setDraft(custom ? value : "");
            else {
              setDraft(null);
              onChange(event.target.value as MediaPreset);
            }
          }}
        >
          <option value="sonyBD">{t("Standard BD-R")}</option>
          <option value="cmcmagBA5">CMC Mag BA5</option>
          <option value="verbatimMKM">Verbatim MKM</option>
          <option value="verbatimHTL">Verbatim HTL</option>
          <option value="verbatIMeBX6A031">Verbatim IMe · MK-BX6A031 S-0824</option>
          <option value="ritekHTL">Ritek BD-R HTL</option>
          <option value="dvdR47">DVD-R / DVD+R 4.7 GB</option>
          <option value="cdR700">CD-R / CD-RW · {t(CD_EFFECT_LABEL)}</option>
          {custom && <option value={value}>{value} mm</option>}
          <option value="custom">{t("Custom radii…")}</option>
        </select>
      </div>
      {draft !== null && !disabled && <div className="burn-cal-block">
        <label className="burn-caption">
          {t("Inner, outer (mm)")}
          <input type="text" style={{ width: "100%" }} value={draft} placeholder="24,58"
            aria-invalid={!!draft && !valid} maxLength={32} onChange={event => setDraft(event.target.value)} />
        </label>
        {draft && !valid && <span role="alert" className="burn-caption">{t("23.9–24.1, 57.9–58.1 mm · Up to 9 decimal places")}</span>}
        <div className="burn-cal-btns">
          <button type="button" className="btn btn-compact" onClick={() => setDraft(null)}>{t("Cancel")}</button>
          <button type="button" className="btn btn-compact" disabled={!valid} onClick={() => {
            if (draft.includes(",") && isBdPreset(draft)) {
              onChange(draft);
              setDraft(null);
            }
          }}>{t("Apply")}</button>
        </div>
      </div>}
    </div>
  );
}
