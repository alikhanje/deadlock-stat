import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchHeroAbilityOrder, fetchHeroBuild, fetchHeroBuildMatches, fetchHeroPopularBuild } from "../api.js";
import AbilityOrder from "../components/AbilityOrder.jsx";
import HeroBackdrop from "../components/HeroBackdrop.jsx";
import ItemIcon from "../components/ItemIcon.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import PopularBuild from "../components/PopularBuild.jsx";
import RecentMatch from "../components/RecentMatch.jsx";
import TierBadge from "../components/TierBadge.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { formatPercent, winRateClass } from "../utils/format.js";

function ItemStage({ stage }) {
  return (
    <div className="item-stage">
      <h3 className="item-stage-title">{stage.title}</h3>
      {stage.items.length === 0 ? (
        <p className="muted small">Нет данных</p>
      ) : (
        <ul className="item-stage-list">
          {stage.items.map((item) => (
            <li key={item.id} className="item-stat">
              <ItemIcon item={item} size={40} />
              <div className="item-stat-body">
                <div className="item-stat-name">{item.name}</div>
                <div className="share-bar">
                  <div className="share-fill" style={{ width: `${item.share}%` }} />
                </div>
              </div>
              <div className="item-stat-nums">
                <div>{formatPercent(item.share)}</div>
                <div className={`small ${winRateClass(item.win_rate)}`}>{formatPercent(item.win_rate)} WR</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function BuildHero() {
  const { heroSlug } = useParams();

  const [build, setBuild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useInitialLoad(loading);

  const [matches, setMatches] = useState(null);
  const [matchesError, setMatchesError] = useState(null);

  const [popular, setPopular] = useState(null);
  const [popularError, setPopularError] = useState(null);

  const [abilities, setAbilities] = useState(null);
  const [abilitiesError, setAbilitiesError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setMatches(null);
    setMatchesError(null);
    setPopular(null);
    setPopularError(null);
    setAbilities(null);
    setAbilitiesError(null);

    fetchHeroBuild(heroSlug)
      .then((data) => !cancelled && setBuild(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    fetchHeroPopularBuild(heroSlug)
      .then((data) => !cancelled && setPopular(data))
      .catch((err) => !cancelled && setPopularError(err.message));

    fetchHeroAbilityOrder(heroSlug)
      .then((data) => !cancelled && setAbilities(data))
      .catch((err) => !cancelled && setAbilitiesError(err.message));

    fetchHeroBuildMatches(heroSlug)
      .then((data) => !cancelled && setMatches(data.items))
      .catch((err) => !cancelled && setMatchesError(err.message));

    return () => {
      cancelled = true;
    };
  }, [heroSlug]);

  if (loading) return <LoadingEye label="Загружаем героя" />;
  if (error) return <p className="status error">Не удалось загрузить: {error}</p>;

  const { hero } = build;
  const heroRgb = (hero.color ?? [221, 102, 56]).join(", ");

  return (
    <section className="hero-page" style={{ "--hero-rgb": heroRgb }}>
      <HeroBackdrop key={hero.slug} hero={hero} />

      <Link to="/builds" className="back-link">
        ← Мета героев
      </Link>

      <div className="signature build-head">
        <div className="signature-art">{hero.card && <img src={hero.card} alt={hero.name} />}</div>
        <div className="signature-info">
          <div className="signature-label">
            {build.rank} · {build.days} дней
          </div>
          <div className="signature-name">{hero.name}</div>
          <TierBadge tier={hero.tier} rating={hero.rating} />
          <div className="signature-stats">
            <div>
              <div className={`stat-value ${winRateClass(hero.win_rate)}`}>{formatPercent(hero.win_rate)}</div>
              <div className="stat-label">винрейт</div>
            </div>
            <div>
              <div className="stat-value">{formatPercent(hero.pick_rate)}</div>
              <div className="stat-label">пикрейт</div>
            </div>
            <div>
              <div className="stat-value">{hero.matches.toLocaleString("ru-RU")}</div>
              <div className="stat-label">матчей</div>
            </div>
            <div>
              <div className="stat-value">{hero.kda.toFixed(2)}</div>
              <div className="stat-label">KDA</div>
            </div>
          </div>
        </div>
      </div>

      <h2 className="section-title">Популярная сборка</h2>
      {popularError ? (
        <p className="status error">Не удалось загрузить сборку: {popularError}</p>
      ) : popular === null ? (
        <LoadingEye label="Собираем сборку" compact />
      ) : popular.build === null ? (
        <p className="status">Мало свежих длинных матчей на этом герое, чтобы собрать сборку.</p>
      ) : (
        <ul className="popular-builds hero-popular-build">
          <PopularBuild build={popular.build} hero={hero} showHero={false} />
        </ul>
      )}

      <h2 className="section-title">
        Порядок прокачки <span className="muted small">самый частый путь, по шагам</span>
      </h2>
      {abilitiesError ? (
        <p className="status error">Не удалось загрузить порядок прокачки: {abilitiesError}</p>
      ) : abilities === null ? (
        <LoadingEye label="Считаем прокачку" compact />
      ) : abilities.order === null || abilities.abilities.length === 0 ? (
        <p className="status">Мало матчей, чтобы определить порядок прокачки.</p>
      ) : (
        <AbilityOrder abilities={abilities.abilities} order={abilities.order} />
      )}

      <h2 className="section-title">
        Предметы <span className="muted small">процент матчей, где предмет купили, и винрейт с ним</span>
      </h2>
      <div className="item-stages">
        {build.stages.map((stage) => (
          <ItemStage key={stage.key} stage={stage} />
        ))}
      </div>

      <h2 className="section-title">
        Последние игры{" "}
        <span className="muted small">
          {build.rank} · предметы в порядке покупки, приглушены улучшенные и проданные
        </span>
      </h2>
      {matchesError ? (
        <p className="status error">Не удалось загрузить матчи: {matchesError}</p>
      ) : matches === null ? (
        <LoadingEye label="Загружаем матчи" compact />
      ) : matches.length === 0 ? (
        <p className="status">За последние дни нет игр на этом герое на высоких рангах.</p>
      ) : (
        <ul className="match-list">
          {matches.map((match) => (
            <RecentMatch key={match.match_id} match={match} />
          ))}
        </ul>
      )}
    </section>
  );
}
