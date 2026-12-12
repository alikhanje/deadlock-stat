import { Link } from "react-router-dom";
import { useI18n } from "../i18n.jsx";
import { usePageMeta } from "../usePageMeta.js";

export default function NotFound() {
  const { t } = useI18n();
  usePageMeta(t("seo.notFound.title"), t("seo.home.description"));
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
