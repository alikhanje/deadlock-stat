import { useEffect, useState } from "react";
import { fetchPatches } from "../api.js";
import LoadingEye from "../components/LoadingEye.jsx";
import PatchContent from "../components/PatchContent.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import PatchKind from "../components/PatchKind.jsx";
import { daysAgo, formatDate } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";
import { usePageMeta } from "../usePageMeta.js";

function PatchMeta({ patch }) {
  const { t } = useI18n();
  return (
    <div className="patch-meta">
      <time dateTime={patch.date}>{formatDate(patch.date)}</time>
      <span className="muted"> · {daysAgo(patch.date)} · </span>
      <PatchKind kind={patch.kind} />
      {patch.link && (
        <>
          <span className="muted"> · </span>
          <a href={patch.link} target="_blank" rel="noreferrer">
            {t("patch.original")}
          </a>
        </>
      )}
    </div>
  );
}

export default function Patches() {
  const { t } = useI18n();
  usePageMeta(t("seo.patches.title"), t("seo.patches.description"));
  const [patches, setPatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);
  useInitialLoad(loading);

  useEffect(() => {
    let cancelled = false;
    fetchPatches()
      .then((data) => !cancelled && setPatches(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <LoadingEye label={t("patches.loading")} />;
  if (error) return <p className="status error">{t("common.loadFailed", { error })}</p>;
  if (patches.length === 0) return <p className="status">{t("patches.empty")}</p>;

  const [latest, ...older] = patches;

  function toggle(id) {
    setOpenId(openId === id ? null : id);
  }

  return (
    <section>
      <div className="page-head">
        <h1>{t("patches.title")}</h1>
        <p className="muted">{t("patches.subtitle")}</p>
      </div>

      <article className="patch latest-patch">
        <div className="signature-label">{t("patch.latest")}</div>
        <h2 className="patch-title">{latest.title}</h2>
        <PatchMeta patch={latest} />
        <PatchContent patch={latest} />
      </article>

      <h2 className="section-title">
        {t("patches.older")} <span className="muted small">{older.length}</span>
      </h2>
      <ul className="patch-list">
        {older.map((patch) => {
          const isOpen = openId === patch.id;
          return (
            <li key={patch.id} className={`patch ${isOpen ? "open" : ""}`}>
              <button className="patch-toggle" onClick={() => toggle(patch.id)} aria-expanded={isOpen}>
                <span className="patch-toggle-title">{patch.title}</span>
                <span className="patch-toggle-date">{formatDate(patch.date)}</span>
                <span className="patch-toggle-arrow" aria-hidden="true">
                  ▾
                </span>
              </button>
              {isOpen && (
                <div className="patch-body">
                  <PatchMeta patch={patch} />
                  <PatchContent patch={patch} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
