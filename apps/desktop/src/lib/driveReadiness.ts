import { english } from "../i18n/messages";
import type { DiscFormat } from "@holodisc/optical/dvd";
import type { DiscProbe, OpticalDrive } from "../tauriBridge";

type Probe = Pick<DiscProbe, "ready" | "detectedFormat" | "isBlank" | "profileName" | "warning" | "bdPolarity">;
type Drive = Pick<OpticalDrive, "id" | "isVirtual">;
const media = { bdr: "single-layer 25 GB HTL BD-R", dvdr: "4.7 GB DVD-R or DVD+R", cdr700: "CD-R or CD-RW" };

// The native probe returns English warnings. Match only complete known
// templates at display time, keeping device diagnostics and profile codes intact.
const probeWarnings = [
  "Could not read the current disc profile ({detail}). Insert a blank BD-R, DVD-R, DVD+R, CD-R or CD-RW and select Refresh drives.",
  "Unsupported disc profile: {detail}. Insert a blank BD-R, DVD-R, DVD+R, CD-R or CD-RW.",
  "Could not read the disc status ({detail}). HoloDisc only burns a disc it can confirm is blank.",
  "BD-R reports an unrecognised format state (descriptor type {detail}). HoloDisc only burns unformatted BD-R without spare areas.",
  "Could not read track 1 information ({detail}). The next writable address cannot be verified.",
  "Track 1 starts at LBA {detail}, not 0.",
  "Disc is not writable from LBA 0 (next writable address is LBA {detail}).",
  "Insert a single-layer 4.7 GB DVD-R / DVD+R (disc reports {detail} free sectors).",
  "Insert a single-layer 25 GB BD-R (disc reports {detail} free sectors; spiral map is single-layer only)."
].map(source => {
  const [prefix, suffix] = source.split("{detail}");
  return { source, prefix, suffix };
});

export function driveMessage(message: string, t: typeof english): string {
  if (message === "Disc is not blank. Insert a blank disc.") {
    return t("You can’t add an image to a disc that already has audio tracks or data. Insert a blank disc.");
  }
  for (const { source, prefix, suffix } of probeWarnings) {
    if (message.startsWith(prefix) && message.endsWith(suffix)) {
      return t(source, { detail: message.slice(prefix.length, -suffix.length) });
    }
  }
  return t(message);
}

// Only the first successful scan may pick a physical drive automatically.
// Losing the user's writer must never redirect a subsequent burn to another.
export function driveAfterScan(previous: string | null, list: (Drive & Pick<OpticalDrive, "product" | "displayName">)[]) {
  if (previous === null) {
    const writer = list.find((d) => !d.isVirtual && !/virtual/i.test(d.product + " " + d.displayName))
      ?? list.find((d) => !d.isVirtual);
    if (writer) return writer.id;
  } else if (list.some((drive) => drive.id === previous)) {
    return previous;
  }
  return list.find((d) => d.isVirtual)?.id ?? "";
}

// Keep the toolbar, both burn buttons and the submit handler in agreement.
// The native writer still checks the inserted disc under exclusive access.
export function driveReadiness(
  drive: Drive | undefined,
  probe: Probe | null,
  format: DiscFormat,
  error?: string | null,
  t = english,
) {
  const blocked = (label: string, message: string) => ({ canStart: false, label: t(label), message: driveMessage(message, t) });
  if (error) return blocked("Drive unavailable", error);
  if (!drive) return blocked("Select a drive", "Check the drive connection, then select Refresh drives.");
  if (drive.isVirtual) {
    return drive.id === `virtual://${format}`
      ? { canStart: true, label: t("Dry-Run Ready"), message: "" }
      : blocked("Disc mismatch", "Select the virtual drive for this project.");
  }
  if (!probe) return blocked("Checking drive…", "Checking the drive and disc…");
  if (probe.bdPolarity === "lth") {
    return blocked("Unsupported disc", "LTH BD-R is not supported. Use a single-layer 25 GB HTL BD-R.");
  }
  if (!probe.ready && probe.warning) return blocked("Drive not ready", probe.warning);
  if (!probe.detectedFormat) {
    return blocked("Drive not ready", "The drive did not identify this disc. Insert a supported blank disc and select Refresh drives.");
  }
  if (probe.detectedFormat !== format) {
    return blocked("Disc mismatch", t("This project needs a {v1}. The drive contains {v2}. Change the project format or insert a matching blank disc and select Refresh drives.", { v1: t(media[format]), v2: probe.profileName }));
  }
  if (!probe.isBlank) return blocked("Disc not blank", t("Insert a blank {v1} and select Refresh drives.", { v1: t(media[format]) }));
  if (!probe.ready) return blocked("Drive not ready", "Cannot check this drive. Select Refresh drives to try again.");
  return { canStart: true, label: t("{v1} Ready", { v1: probe.profileName }), message: "" };
}
