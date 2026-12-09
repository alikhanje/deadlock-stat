import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "./locales/en.js";
import ru from "./locales/ru.js";

const DICTIONARIES = { ru, en };
export const LANGUAGES = ["ru", "en"];
const STORAGE_KEY = "deadlock-stat-lang";

function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {
  }
  return navigator.language?.toLowerCase().startsWith("ru") ? "ru" : "en";
}

let currentLang = detectLanguage();

export function getLang() {
  return currentLang;
}

export function getLocale() {
  return currentLang === "ru" ? "ru-RU" : "en-US";
}

export function translate(key, vars) {
  const text = DICTIONARIES[currentLang][key] ?? DICTIONARIES.ru[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(currentLang);

  const setLang = useCallback((next) => {
    currentLang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
    }
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: translate }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  return useContext(LanguageContext);
}
