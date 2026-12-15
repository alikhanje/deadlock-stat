import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getLocale, useI18n } from "../i18n.jsx";
import { getSeason } from "./season.js";
import "./festive.css";

const STORAGE_KEY = "deadlock-stat-festive";

function readEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

const FestiveContext = createContext(null);

export function FestiveProvider({ children }) {
  const [season] = useState(() => getSeason());
  const [enabled, setEnabled] = useState(readEnabled);
  const festive = season.active && enabled;

  useEffect(() => {
    document.documentElement.classList.toggle("festive", festive);
  }, [festive]);

  const value = useMemo(() => {
    function toggle() {
      const next = !enabled;
      setEnabled(next);
      try {
        localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {
      }
    }
    return { ...season, festive, toggle };
  }, [season, enabled, festive]);

  return <FestiveContext.Provider value={value}>{children}</FestiveContext.Provider>;
}

export function useFestive() {
  return useContext(FestiveContext);
}

export function useFestiveWelcome() {
  const { t } = useI18n();
  const { festive, daysLeft } = useFestive();
  if (!festive) return { label: t("home.welcomeLabel"), title: t("home.welcomeTitle") };
  if (daysLeft === 0) return { label: t("home.welcomeLabel"), title: t("festive.newYear") };
  const when = new Intl.RelativeTimeFormat(getLocale(), { numeric: "auto" }).format(daysLeft, "day");
  return { label: t("festive.countdown", { when }), title: t("festive.upcoming") };
}

export function FestiveToggle() {
  const { t } = useI18n();
  const { active, festive, toggle } = useFestive();
  if (!active) return null;
  const label = t(festive ? "festive.turnOff" : "festive.turnOn");
  return (
    <button type="button" className="festive-toggle" aria-pressed={festive} aria-label={label} title={label} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        {[0, 60, 120].map((angle) => (
          <path key={angle} d="M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3" transform={`rotate(${angle} 12 12)`} />
        ))}
      </svg>
    </button>
  );
}

export function Garland() {
  const { festive } = useFestive();
  if (!festive) return null;
  return (
    <div className="garland" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

export function Ornament() {
  const { festive } = useFestive();
  if (!festive) return null;
  return (
    <div className="ornament" aria-hidden="true">
      <img src="/deadlock-eye.png" alt="" width={112} height={112} />
    </div>
  );
}
