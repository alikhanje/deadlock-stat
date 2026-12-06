import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMeta } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import TierBadge from "../components/TierBadge.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { formatPercent, winRateClass } from "../utils/format.js";

const TIERS = ["S", "A", "B", "C", "D"];

function TopHeroCard({ hero }) {
  return (
    <Link to={`/builds/${hero.slug}`} className="top-hero" style={{ "--hero-rgb": (hero.color ?? [221, 102, 56]).join(", ") }}>
      <div className="top-hero-art">{hero.card && <img src={hero.card} alt="" loading="lazy" />}</div>
      <div className="top-hero-info">
        <div className="top-hero-name">{hero.name}</div>
        <TierBadge tier={hero.tier} rating={hero.rating} />
        <div className="small">
          <span className={winRateClass(hero.win_rate)}>{formatPercent(hero.win_rate)}</span>
          <span className="muted"> винрейт</span>
        </div>
      </div>
    </Link>
  );
}

function HeroChip({ hero }) {
  return (
    <Link to={`/builds/${hero.slug}`} className="hero-chip">
      <HeroIcon name={hero.name} image={hero.image} size={40} />
      <div className="hero-chip-text">
        <div className="hero-chip-name">{hero.name}</div>
        <div className="small">
          <span className="hero-chip-rating">{hero.rating}</span>
          <span className="muted"> · </span>
          <span className={winRateClass(hero.win_rate)}>{formatPercent(hero.win_rate)}</span>
        </div>
      </div>
    </Link>
  );
}

export default function Builds() {
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useInitialLoad(loading);

  useEffect(() => {
    let cancelled = false;
    fetchMeta()
      .then((data) => !cancelled && setMeta(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <LoadingEye label="Загружаем мету" />;
  if (error) return <p className="status error">Не удалось загрузить: {error}</p>;

  const top = meta.heroes.slice(0, 5);

  return (
    <section>
      <div className="page-head">
        <h1>Мета героев</h1>
        <p className="muted">
          Матчи {meta.rank} за последние {meta.days} дней. Оценка из 100 складывается из винрейта и популярности
          героя. Нажми на героя, чтобы увидеть его предметы и свежие игры.
        </p>
      </div>

      <h2 className="section-title">Топ меты</h2>
      <div className="top-heroes">
        {top.map((hero) => (
          <TopHeroCard key={hero.hero_id} hero={hero} />
        ))}
      </div>

      <h2 className="section-title">Тир-лист</h2>
      <div className="tier-list">
        {TIERS.map((tier) => {
          const heroes = meta.heroes.filter((h) => h.tier === tier);
          if (heroes.length === 0) return null;
          return (
            <div key={tier} className={`tier-row tier-${tier.toLowerCase()}`}>
              <div className="tier-row-letter">{tier}</div>
              <div className="tier-row-heroes">
                {heroes.map((hero) => (
                  <HeroChip key={hero.hero_id} hero={hero} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
