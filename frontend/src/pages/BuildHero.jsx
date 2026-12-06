import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchHeroBuild, fetchHeroBuildMatches } from "../api.js";
import HeroBackdrop from "../components/HeroBackdrop.jsx";
import ItemIcon from "../components/ItemIcon.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import TierBadge from "../components/TierBadge.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { formatDuration, formatPercent, formatSouls, timeAgo, winRateClass } from "../utils/format.js";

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

function RecentMatch({ match }) {
  return (
    <li>
      <Link to={`/match/${match.match_id}?player=${match.account_id}`} className={`recent-match ${match.won ? "win" : "loss"}`}>
        <div className="recent-player">
          {match.avatar ? <img className="avatar avatar-sm" src={match.avatar} alt="" /> : <span className="avatar avatar-sm avatar-empty" />}
          <div className="recent-player-text">
            <div className="recent-player-name">{match.name}</div>
            <div className="small">
              <span className={match.won ? "good" : "bad"}>{match.won ? "Победа" : "Поражение"}</span>
              <span className="muted"> · {timeAgo(match.start_time)}</span>
            </div>
          </div>
        </div>

        <div className="recent-rank">
          {match.rank && (
            <span className="rank" style={{ color: match.rank.color }}>
              {match.rank.image && <img src={match.rank.image} alt="" width={24} height={24} />}
              {match.rank.name} {match.rank.subrank}
            </span>
          )}
        </div>

        <div className="match-kda">
          <div>
            {match.kills} <span className="muted">/</span> <span className="bad">{match.deaths}</span>{" "}
            <span className="muted">/</span> {match.assists}
          </div>
          <div className="muted small">
            <span className="souls">{formatSouls(match.net_worth)}</span> · {formatDuration(match.duration_s)}
          </div>
        </div>

        <div className="item-list">
          {match.items.map((item) => (
            <ItemIcon key={item.id} item={item} size={28} />
          ))}
        </div>
      </Link>
    </li>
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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setMatches(null);
    setMatchesError(null);

    fetchHeroBuild(heroSlug)
      .then((data) => !cancelled && setBuild(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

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

      <h2 className="section-title">
        Предметы <span className="muted small">процент матчей, где предмет купили, и винрейт с ним</span>
      </h2>
      <div className="item-stages">
        {build.stages.map((stage) => (
          <ItemStage key={stage.key} stage={stage} />
        ))}
      </div>

      <h2 className="section-title">
        Последние игры <span className="muted small">{build.rank}</span>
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
