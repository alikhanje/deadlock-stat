import { Link } from "react-router-dom";
import HeroIcon from "./HeroIcon.jsx";
import ItemIcon from "./ItemIcon.jsx";
import { formatDuration } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

function BuildItem({ item, size, showMinute }) {
  const { t } = useI18n();
  const title = t("build.itemTitle", { name: item.name, share: item.share, time: formatDuration(item.avg_buy_s) });
  return (
    <li className="final-build-item">
      <ItemIcon item={item} size={size} title={title} />
      <span className="final-build-share">{item.share}%</span>
      {showMinute && <span className="final-build-minute">{Math.floor(item.avg_buy_s / 60)}m</span>}
    </li>
  );
}

export default function PopularBuild({ build, hero = build.hero, showHero = true, children }) {
  const { t } = useI18n();
  return (
    <li className="popular-build" style={{ "--hero-rgb": (hero?.color ?? [221, 102, 56]).join(", ") }}>
      {showHero && (
        <div className="popular-build-head">
          <Link to={`/builds/${hero.slug}`} className="popular-build-hero" title={t("build.heroBuilds", { name: hero.name })}>
            <HeroIcon name={hero.name} image={hero.image} size={40} />
          </Link>
          <div className="popular-build-title">
            <Link to={`/builds/${hero.slug}`} className="popular-build-name hero-name-link">
              {hero.name}
            </Link>
            <div className="small muted">{t("build.finalHint")}</div>
          </div>
        </div>
      )}

      <div className="final-build">
        <ol className="final-build-core" aria-label={t("build.coreLabel")}>
          {build.core.map((item) => (
            <BuildItem key={item.id} item={item} size={34} showMinute />
          ))}
        </ol>

        {build.extra.length > 0 && (
          <div className="final-build-extra">
            <div className="final-build-label">{t("build.alsoBought")}</div>
            <ul className="final-build-core">
              {build.extra.map((item) => (
                <BuildItem key={item.id} item={item} size={26} />
              ))}
            </ul>
          </div>
        )}
      </div>

      {children}
    </li>
  );
}
