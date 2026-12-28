import type { DiscFormat } from "@holodisc/optical/isoWriter";
import type { BurnSpeed, OpticalDrive } from "../tauriBridge";

export interface DriveSpeedHint {
  severity: "warn" | "info";
  /** i18n key */
  messageKey: string;
  params?: Record<string, string | number>;
}

/**
 * Known BD-R Stream Recording (WRITE(12) Streaming=1) speed throttling behaviors by drive family.
 * Many slim laptop/USB BD-R drives accept 4x/6x in SET STREAMING but firmware-clamp actual write
 * speed to 2x CLV (~8.5 MiB/s) on budget media such as CMCMAG-BA5.
 */
export function getDriveSpeedHint(
  drive: OpticalDrive | null | undefined,
  format: DiscFormat,
  speed: BurnSpeed,
): DriveSpeedHint | null {
  if (!drive || drive.isVirtual || format !== "bdr") return null;
  if (speed !== "x4" && speed !== "x6" && speed !== "max") return null;

  const id = `${drive.vendor} ${drive.product} ${drive.displayName}`.toUpperCase();

  // Panasonic / Matshita slim BD-R writers (confirmed on UJ240AS: 6x request writes at flat 8.5 MiB/s = 2x)
  if (/MATSHITA.*(UJ240|UJ260|UJ262|UJ272)/.test(id)) {
    return {
      severity: "warn",
      messageKey:
        "This drive ({drive}) firmware-limits BD-R stream recording to ~2× (~8.5 MiB/s). Choosing 4× or 6× will take the same time as 2×.",
      params: { drive: `${drive.vendor} ${drive.product}`.trim() },
    };
  }

  // LG / HL-DT-ST slim bus-powered BD-R writers
  if (/HL-DT-ST.*(BP50|BP55|BP60|BP71N|BU40N)/.test(id)) {
    return {
      severity: "info",
      messageKey:
        "Slim USB drive ({drive}): BD-R stream recording often throttles down to 2×–4× depending on media and USB power. 2× is recommended for consistent quality.",
      params: { drive: `${drive.vendor} ${drive.product}`.trim() },
    };
  }

  // Pioneer slim BD-R writers
  if (/PIONEER.*(BDR-UD03|BDR-UD04|BDR-XD05|BDR-XD07|BDR-XD08)/.test(id)) {
    return {
      severity: "info",
      messageKey:
        "Slim USB drive ({drive}): 2× is the most tested speed for BD-R holograms; higher speeds may throttle depending on media batch.",
      params: { drive: `${drive.vendor} ${drive.product}`.trim() },
    };
  }

  return null;
}
