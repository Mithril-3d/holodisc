import { useLocale } from "../i18n";
/// <reference types="vite/client" />
import { MoonStarsIcon } from "@phosphor-icons/react";

const isNightly = import.meta.env.MODE === "nightly";

export function NightlyBadge() {
  const { t } = useLocale();
  if (!isNightly) return null;
  return (
    <span className="nightly-channel" role="img" aria-label={t("Nightly — Experimental build")} title={t("Nightly — Experimental build")}>
      <MoonStarsIcon aria-hidden="true" size={13} weight="fill" />
      <span>{t("Nightly")}</span>
    </span>
  );
}
