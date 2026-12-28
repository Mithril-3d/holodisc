import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { resolveLanguage, storageKey, translator, type Language } from "./messages";
export { languages, resolveLanguage, translator, type Language } from "./messages";

function initialLanguage(): Language {
  try {
    return resolveLanguage(window.localStorage.getItem(storageKey) ?? window.navigator?.language ?? null);
  } catch {
    return "en";
  }
}

function makeLocale(language: Language, setLanguage: (language: Language) => void) {
  const t = translator(language);
  const rules = new Intl.PluralRules(language);
  const numbers = new Intl.NumberFormat(language);
  function count(n: number, singular: string, plural: string) {
    return t(rules.select(n) === "one" ? singular : plural, { count: numbers.format(n) });
  }
  return { language, setLanguage, t, count };
}

const Locale = createContext(makeLocale("en", () => {}));
export const useLocale = () => useContext(Locale);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage);
  const value = useMemo(() => makeLocale(language, (next) => {
    setLanguage(next);
    try {
      window.localStorage.setItem(storageKey, next);
    } catch {
      // Keep the new language for this session if storage is unavailable.
    }
  }), [language]);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <Locale.Provider value={value}>{children}</Locale.Provider>;
}
