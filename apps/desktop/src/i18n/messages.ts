import ja from "./ja.json";

export const languages = { en: "English", ja: "日本語" } as const;
export type Language = keyof typeof languages;
export const storageKey = "holodisc.language.v1";

export function resolveLanguage(value: string | null): Language {
  const language = value?.toLowerCase().split("-")[0];
  return language && Object.hasOwn(languages, language) ? language as Language : "en";
}

// English source messages are also the fallback. Only pass app-owned UI strings here.
type Message = string | { context: string; message: string };

export function translator(language: Language) {
  const catalog: Readonly<Record<string, string>> = language === "ja" ? ja : {};
  return (source: Message, values?: Record<string, string | number>) => {
    const message = typeof source === "string" ? source : source.message;
    const key = typeof source === "string" ? message : `${source.context}|${message}`;
    const text = Object.hasOwn(catalog, key) ? catalog[key] : message;
    if (!values) return text;
    return text.replace(/\{(\w+)\}/g, (token, key: string) =>
      Object.hasOwn(values, key) ? String(values[key]) : token);
  };
}

/** Native dialogs run outside React. Read the locale applied by LocaleProvider. */
export function dialogText(source: string, values?: Record<string, string | number>) {
  return translator(resolveLanguage(typeof document === "undefined" ? null : document.documentElement.lang))(source, values);
}

export const english = translator("en");
