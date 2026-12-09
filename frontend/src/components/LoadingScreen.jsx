import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";
import { useI18n } from "../i18n.jsx";


export default function LoadingScreen({ hidden }) {
  const [removed, setRemoved] = useState(false);
  const ref = useRef(null);
  const { t } = useI18n();


  useEffect(() => {
    if (!hidden) return;
    const frame = requestAnimationFrame(() => {
      const fading = ref.current?.getAnimations().some((a) => a.transitionProperty === "opacity");
      if (!fading) setRemoved(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [hidden]);

  if (removed) return null;

  function handleTransitionEnd(event) {
    if (hidden && event.target === event.currentTarget) setRemoved(true);
  }

  return (
    <div
      ref={ref}
      className={`loading-screen ${hidden ? "is-hidden" : ""}`}
      role="status"
      aria-label={t("common.loading")}
      aria-hidden={hidden}
      onTransitionEnd={handleTransitionEnd}
    >
      <img className="loading-logo" src="/deadlock-eye.png" alt="" width={128} height={128} />
    </div>
  );
}
