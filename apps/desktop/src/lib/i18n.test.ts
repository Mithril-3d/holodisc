import { afterEach, describe, expect, it } from "vitest";
import {
  getLanguagePreference,
  getResolvedLocale,
  resolveLocale,
  setLanguagePreference,
  translate,
} from "./i18n";

describe("i18n", () => {
  afterEach(() => {
    setLanguagePreference("system");
  });

  it("defaults to English in non-browser test environments", () => {
    expect(resolveLocale("system")).toBe("en");
    expect(getLanguagePreference()).toBe("system");
    expect(getResolvedLocale()).toBe("en");
  });

  it("resolves system locale from navigator language", () => {
    expect(resolveLocale("system", "ja")).toBe("ja");
    expect(resolveLocale("system", "ja-JP")).toBe("ja");
    expect(resolveLocale("system", "en-US")).toBe("en");
    expect(resolveLocale("system", "fr-FR")).toBe("en");
  });

  it("switches between English and Japanese explicitly", () => {
    setLanguagePreference("ja");
    expect(getResolvedLocale()).toBe("ja");
    expect(translate("Appearance")).toBe("外観");
    expect(translate("Disc packs")).toBe("ディスクパック");
    expect(translate("Inner edge (mm)")).toBe("内周半径 r0 (mm)");
    expect(translate("Outer edge (mm)")).toBe("外周半径 r1 (mm)");

    setLanguagePreference("en");
    expect(getResolvedLocale()).toBe("en");
    expect(translate("Appearance")).toBe("Appearance");
    expect(translate("Disc packs")).toBe("Disc packs");
  });

  it("interpolates variables in both English and Japanese", () => {
    expect(
      translate("Pack saved to {path}", { path: "test.json" }, "en"),
    ).toBe("Pack saved to test.json");
    expect(
      translate("Pack saved to {path}", { path: "test.json" }, "ja"),
    ).toBe("パックを test.json に保存しました");
  });

  it("falls back to original English text for unknown keys", () => {
    expect(translate("Untranslated Label", undefined, "ja")).toBe("Untranslated Label");
  });
});
