import { formatNumber, formatPercent, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

function BuildRow({ build, place }) {
  const { t } = useI18n();
  const name = build.name ?? t("hero.community.unnamed");
  return (
    <li className="community-build">
      <span className="muted">{place}</span>
      <div className="community-build-title">
        <div className="community-build-name" title={name}>
          {name}
        </div>
        <div className="small muted">ID {build.id}</div>
      </div>
      <span className="small muted">{t("hero.community.matches", { n: formatNumber(build.matches) })}</span>
      <span className={`community-build-rate ${winRateClass(build.win_rate)}`}>{formatPercent(build.win_rate)}</span>
    </li>
  );
}

export default function CommunityBuilds({ data, error }) {
  const { t } = useI18n();
  return (
    <div className="community-builds">
      <div className="community-builds-head">
        <h3 className="final-build-label">{t("hero.community.title")}</h3>
        {data && (
          <span className="small muted">{t("hero.community.hint", { rank: data.rank, days: data.days })}</span>
        )}
      </div>
      {error ? (
        <p className="small error">{t("hero.community.failed", { error })}</p>
      ) : data === null ? (
        <p className="small muted">{t("hero.community.loading")}</p>
      ) : data.items.length === 0 ? (
        <p className="small muted">{t("hero.community.empty")}</p>
      ) : (
        <ol className="community-builds-list">
          {data.items.map((build, index) => (
            <BuildRow key={build.id} build={build} place={index + 1} />
          ))}
        </ol>
      )}
    </div>
  );
}
