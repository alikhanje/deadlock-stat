import { Link } from "react-router-dom";
import { useI18n } from "../i18n.jsx";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <section>
      <div className="page-head">
        <h1>404</h1>
        <p className="muted">{t("notFound.text")}</p>
      </div>
      <Link to="/" className="button">
        {t("notFound.home")}
      </Link>
    </section>
  );
}
