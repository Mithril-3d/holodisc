import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { LocaleProvider, resolveLanguage, translator, useLocale } from "./index";
import { FirstDiscSetup } from "../components/FirstDiscSetup";
import { STARTER_CATALOG } from "../lib/starterCatalog";
import ja from "./ja.json";

afterEach(() => vi.unstubAllGlobals());

it("accepts regional language tags and falls back to English", () => {
  expect(resolveLanguage("JA-JP")).toBe("ja");
  for (const value of [null, "", "fr", "constructor", "__proto__"]) {
    expect(resolveLanguage(value)).toBe("en");
  }
  expect(translator("ja")("Not translated")).toBe("Not translated");
  expect(translator("ja")("constructor")).toBe("constructor");
  expect(translator("en")("Settings")).toBe("Settings");
});

it("keeps all placeholders and inserts names literally, once", () => {
  const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const [source, translation] of Object.entries(ja)) {
    expect(translation.trim(), source).not.toBe("");
    expect(tokens(translation), source).toEqual(tokens(source));
  }
  const name = "$& {name} <b>設定</b>";
  expect(translator("ja")("Rename {name}", { name })).toBe(`「${name}」の名前を変更`);
});

it("localizes built-in template names and descriptions", () => {
  for (const { title, subtitle } of STARTER_CATALOG) {
    expect(ja).toHaveProperty(title);
    expect(ja).toHaveProperty(subtitle);
  }
});

function Example() {
  const { count } = useLocale();
  return <>{[1, 1200].map((n) => count(n, "{count} layer", "{count} layers"))}</>;
}

it("renders saved Japanese before first paint and tolerates blocked storage", () => {
  const render = () => renderToStaticMarkup(
    <LocaleProvider>
      <FirstDiscSetup finish={() => {}} />
      <Example />
    </LocaleProvider>,
  );
  vi.stubGlobal("window", { localStorage: { getItem: () => "ja" } });
  expect(render()).toContain("HoloDisc へようこそ");
  expect(render()).toContain("1 レイヤー1,200 レイヤー");
  vi.stubGlobal("window", { get localStorage() { throw new Error("blocked"); } });
  expect(render()).toContain("Welcome to HoloDisc");
  expect(render()).toContain("1 layer1,200 layers");
});

it("distinguishes mesh faces from symmetry and font weight from theme", () => {
  const t = translator("ja");
  expect(t({ context: "mesh", message: "Quad" })).toBe("四角形");
  expect(t("Quad")).toBe("4 分割");
  expect(t({ context: "font", message: "Light" })).toBe("細字");
  expect(t("Light")).toBe("ライト");
  expect(t({ context: "unknown", message: "Quad" })).toBe("Quad");
  expect(translator("en")({ context: "mesh", message: "Quad" })).toBe("Quad");
});

it("uses the OS language on first launch and prioritizes the saved choice", () => {
  function Selection() {
    return <>{useLocale().language}</>;
  }
  const render = (saved: string | null) => {
    vi.stubGlobal("window", { navigator: { language: "ja-JP" }, localStorage: { getItem: () => saved } });
    return renderToStaticMarkup(<LocaleProvider><Selection /></LocaleProvider>);
  };
  expect(render(null)).toBe("ja");
  expect(render("en")).toBe("en");
});

it("has Japanese translations for literal interface messages", () => {
  const sources = import.meta.glob(["../App.tsx", "../components/*.tsx", "../lib/*.ts", "../tauriBridge.ts", "!../**/*.test.*"],
    { eager: true, query: "?raw", import: "default" });
  const missing = new Set<string>();
  for (const [file, source] of Object.entries(sources)) {
    for (const match of String(source).matchAll(/\b(?:t|dialogText)\(("(?:[^"\\]|\\.)*")/g)) {
      const key = JSON.parse(match[1]);
      if (!Object.hasOwn(ja, key)) missing.add(file + " " + key);
    }
  }
  expect(Object.keys(sources)).toContain("../App.tsx");
  expect([...missing]).toEqual([]);
});

it("covers indirect labels, viewing guides and disc checks", async () => {
  const { VIEWING_PRESETS } = await import("../lib/studioTypes");
  const { DESIGN_AGENT_STARTER_ACTIONS, DESIGN_AGENT_FOLLOW_UP_ACTIONS } = await import("../lib/discDesignAgent");
  const { discAdvice } = await import("../lib/burnReport");
  const { guidance, outcomes } = await import("../lib/burnHistory");
  const { printCheckCopy, explain } = await import("../lib/printCheck");
  const t = translator("ja");
  const messages = [
    ...VIEWING_PRESETS.map(p => p.viewingGuide),
    ...[...DESIGN_AGENT_STARTER_ACTIONS, ...DESIGN_AGENT_FOLLOW_UP_ACTIONS].map(a => a.title),
    ...Object.values(discAdvice),
    ...Object.values(printCheckCopy).filter((value): value is Extract<typeof value, string> => typeof value === "string"),
    ...outcomes.flatMap(outcome => [guidance("bdr", outcome), guidance("dvdr", outcome)]),
  ];
  for (const key of messages.filter(Boolean)) expect(t(key), key).not.toBe(key);
  const title = "Star {v1} $&";
  expect(explain({ kind: "product", name: title }, "bdr", t).text).toContain(title);
});
