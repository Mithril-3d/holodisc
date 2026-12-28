import { useLocale } from "../i18n";
import type { ReactNode } from "react";
import { IconHelp, IconReset } from "./Icons";

interface InspectorFieldProps {
  label: string;
  valueLabel?: string;
  help?: string;
  canReset?: boolean;
  onReset?: () => void;
  children: ReactNode;
}

/**
 * macOS-parity inspector control row:
 * Shows both the reset (↺) button and help (?) icon ONLY on hover/focus of the row container.
 */
export function InspectorField({
  label,
  valueLabel,
  help,
  canReset = false,
  onReset,
  children,
}: InspectorFieldProps) {
  const { t } = useLocale();
  return (
    <div className="field-row hover-tools-container">
      <div className="field-header">
        <span className="field-label-group">
          <span>{label}</span>
          {help && (
            <button
              type="button"
              className="icon-ghost hover-only-tool"
              title={help}
              aria-label={t("Help: {v1}", { v1: String(label) })}
            >
              <IconHelp size={12} />
            </button>
          )}
        </span>
        <span className="field-value-group">
          {canReset && onReset && (
            <button
              type="button"
              className="icon-ghost hover-only-tool"
              title={t("Reset {v1}", { v1: String(label) })}
              aria-label={t("Reset {v1}", { v1: String(label) })}
              onClick={onReset}
            >
              <IconReset size={11} />
            </button>
          )}
          {valueLabel !== undefined && <strong>{valueLabel}</strong>}
        </span>
      </div>
      {children}
    </div>
  );
}
