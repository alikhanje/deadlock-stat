import "./LoadingScreen.css";
import { useI18n } from "../i18n.jsx";

export default function LoadingEye({ label, compact = false }) {
  const { t } = useI18n();
  label ??= t("common.loading");
  return (
    <div className={`loading-eye ${compact ? "compact" : ""}`} role="status" aria-label={label}>
      <img className="loading-logo" src="/deadlock-eye.png" alt="" width={128} height={128} />
    </div>
  );
}
