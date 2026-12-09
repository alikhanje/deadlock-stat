import { Link } from "react-router-dom";
import { formatPercent, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

const REASONS = ["best_main", "most_played"];

export default function SignatureHero({ hero }) {
  const { t } = useI18n();
  return (
    <div className="signature">
      <div className="signature-art">
        {hero.card && <img src={hero.card} alt={hero.name} />}
      </div>

      <div className="signature-info">
        <div className="signature-label">{t("signature.label")}</div>
        <div className="signature-name">{hero.name}</div>
        {REASONS.includes(hero.reason) && <div className="signature-reason muted small">{t(`signature.${hero.reason}`)}</div>}

        <div className="signature-stats">
          <div>
            <div className="stat-value">{hero.matches}</div>
            <div className="stat-label">{t("common.matches")}</div>
          </div>
          <div>
            <div className={`stat-value ${winRateClass(hero.win_rate)}`}>{formatPercent(hero.win_rate)}</div>
            <div className="stat-label">{t("common.winRate")}</div>
          </div>
          <div>
            <div className="stat-value">{hero.kda.toFixed(2)}</div>
            <div className="stat-label">KDA</div>
          </div>
        </div>


        <div className="share">
          <div className="share-bar">
            <div className="share-fill" style={{ width: `${hero.share}%` }} />
          </div>
          <div className="muted small">{t("signature.share", { share: formatPercent(hero.share) })}</div>
        </div>

        {hero.slug && (
          <Link to={`/builds/${hero.slug}`} className="signature-link">
            {t("signature.builds", { name: hero.name })}
          </Link>
        )}
      </div>
    </div>
  );
}
