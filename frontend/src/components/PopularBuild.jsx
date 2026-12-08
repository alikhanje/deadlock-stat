import { Link } from "react-router-dom";
import HeroIcon from "./HeroIcon.jsx";
import ItemIcon from "./ItemIcon.jsx";
import { formatDuration } from "../utils/format.js";

function itemTitle(item) {
  return `${item.name} — в конце матча у ${item.share}% игроков, покупают в среднем на ${formatDuration(item.avg_buy_s)}`;
}

function BuildItem({ item, size, showMinute }) {
  return (
    <li className="final-build-item">
      <ItemIcon item={item} size={size} title={itemTitle(item)} />
      <span className="final-build-share">{item.share}%</span>
      {showMinute && <span className="final-build-minute">{Math.floor(item.avg_buy_s / 60)}m</span>}
    </li>
  );
}

export default function PopularBuild({ build, hero = build.hero, showHero = true }) {
  return (
    <li className="popular-build" style={{ "--hero-rgb": (hero?.color ?? [221, 102, 56]).join(", ") }}>
      {showHero && (
        <div className="popular-build-head">
          <Link to={`/builds/${hero.slug}`} className="popular-build-hero" title={`Сборки на ${hero.name}`}>
            <HeroIcon name={hero.name} image={hero.image} size={40} />
          </Link>
          <div className="popular-build-title">
            <Link to={`/builds/${hero.slug}`} className="popular-build-name hero-name-link">
              {hero.name}
            </Link>
            <div className="small muted">чаще всего в инвентаре к концу матча</div>
          </div>
        </div>
      )}

      <div className="final-build">
        <ol className="final-build-core" aria-label="Основная сборка в порядке покупки">
          {build.core.map((item) => (
            <BuildItem key={item.id} item={item} size={34} showMinute />
          ))}
        </ol>

        {build.extra.length > 0 && (
          <div className="final-build-extra">
            <div className="final-build-label">Также берут</div>
            <ul className="final-build-core">
              {build.extra.map((item) => (
                <BuildItem key={item.id} item={item} size={26} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </li>
  );
}
