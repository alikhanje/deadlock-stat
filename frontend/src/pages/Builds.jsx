import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMeta } from "../api.js";
import LoadingEye from "../components/LoadingEye.jsx";
import RoleColumn from "../components/RoleColumn.jsx";
import TierBadge from "../components/TierBadge.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { formatPercent, winRateClass } from "../utils/format.js";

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
  const heroesById = Object.fromEntries(meta.heroes.map((hero) => [hero.hero_id, hero]));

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

      <h2 className="section-title">Тир-лист по ролям</h2>
      <div className="role-columns">
        {meta.categories.map((category) => (
          <RoleColumn
            key={category.key}
            category={category}
            heroes={category.hero_ids.map((id) => heroesById[id]).filter(Boolean)}
          />
        ))}
      </div>
    </section>
  );
}
