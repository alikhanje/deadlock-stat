import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchPlayer, fetchPlayerMatches } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import MatchRow from "../components/MatchRow.jsx";
import SignatureHero from "../components/SignatureHero.jsx";
import HeroBackdrop from "../components/HeroBackdrop.jsx";
import { formatNumber, formatPercent, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import { usePageMeta } from "../usePageMeta.js";

const PAGE_SIZE = 20;


function StatTile({ label, value, className = "" }) {
  return (
    <div className="stat-tile">
      <div className={`stat-value ${className}`}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function Player() {
  const { accountId } = useParams();
  const { t } = useI18n();

  const [player, setPlayer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  useInitialLoad(loading);

  useEffect(() => {

    let cancelled = false;

    setLoading(true);
    setError(null);
    setPlayer(null);
    setMatches([]);

    Promise.all([fetchPlayer(accountId), fetchPlayerMatches(accountId, 0, PAGE_SIZE)])
      .then(([playerData, matchesData]) => {
        if (cancelled) return;
        setPlayer(playerData);
        setMatches(matchesData.items);
        setTotalMatches(matchesData.total);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));


    return () => {
      cancelled = true;
    };
  }, [accountId]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const data = await fetchPlayerMatches(accountId, matches.length, PAGE_SIZE);
      setMatches([...matches, ...data.items]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  const playerName = player && (player.name ?? t("player.fallback", { id: player.account_id }));
  usePageMeta(
    playerName && t("seo.player.title", { name: playerName }),
    playerName && t("seo.player.description", { name: playerName }),
  );

  if (loading) return <LoadingEye label={t("player.loading")} />;
  if (error && !player) return <p className="status error">{t("common.loadFailed", { error })}</p>;

  const { summary, rank, top_heroes: topHeroes, signature_hero: signatureHero } = player;


  const heroRgb = (signatureHero?.color ?? [221, 102, 56]).join(", ");

  return (
    <section className="player-page" style={{ "--hero-rgb": heroRgb }}>
      {signatureHero && <HeroBackdrop key={signatureHero.slug} hero={signatureHero} />}
      <div className="player-head">
        {player.avatar ? (
          <img className="avatar avatar-lg" src={player.avatar} alt="" />
        ) : (
          <span className="avatar avatar-lg avatar-empty" />
        )}

        <div className="player-head-info">
          <h1>{player.name ?? t("player.fallback", { id: player.account_id })}</h1>
          <div className="player-meta">
            {rank && (
              <span className="rank" style={{ color: rank.color }}>
                {rank.image && <img src={rank.image} alt="" width={28} height={28} />}
                {rank.name} {rank.subrank}
              </span>
            )}
            {player.profile_url && (
              <a className="muted" href={player.profile_url} target="_blank" rel="noreferrer">
                {t("player.steam")}
              </a>
            )}
          </div>
        </div>
      </div>

      {summary.matches === 0 ? (
        <p className="status">{t("player.noMatches")}</p>
      ) : (
        <>
          <div className="stat-grid">
            <StatTile label={t("player.matches")} value={formatNumber(summary.matches)} />
            <StatTile
              label={t("player.winRate")}
              value={formatPercent(summary.win_rate)}
              className={winRateClass(summary.win_rate)}
            />
            <StatTile label="KDA" value={summary.kda.toFixed(2)} />
            <StatTile
              label={t("player.avgKda")}
              value={`${summary.avg_kills} / ${summary.avg_deaths} / ${summary.avg_assists}`}
              className="compact"
            />
            <StatTile label={t("player.month")} value={summary.last_30d_matches} />
          </div>

          {signatureHero && <SignatureHero hero={signatureHero} />}

          <h2 className="section-title">{t("player.favorite")}</h2>
          <div className="table-wrap">
            <table className="stats-table">
              <thead>
                <tr>
                  <th>{t("player.hero")}</th>
                  <th className="num">{t("player.matchesCol")}</th>
                  <th className="num">{t("player.winRate")}</th>
                  <th className="num">KDA</th>
                </tr>
              </thead>
              <tbody>
                {topHeroes.map((hero) => (
                  <tr key={hero.hero_id}>
                    <td>
                      <Link to={`/builds/${hero.slug}`} className="hero-cell hero-link">
                        <HeroIcon name={hero.name} image={hero.image} />
                        <span>{hero.name}</span>
                      </Link>
                    </td>
                    <td className="num">{hero.matches}</td>
                    <td className={`num ${winRateClass(hero.win_rate)}`}>{formatPercent(hero.win_rate)}</td>
                    <td className="num">{hero.kda.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="section-title">
            {t("player.recent")} <span className="muted small">{t("player.recentCount", { shown: matches.length, total: totalMatches })}</span>
          </h2>
          <ul className="match-list">
            {matches.map((match) => (
              <MatchRow key={match.match_id} match={match} accountId={player.account_id} />
            ))}
          </ul>

          {error && <p className="status error">{error}</p>}

          {matches.length < totalMatches && (
            <div className="load-more">
              <button className="button button-ghost" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? t("common.loadingMore") : t("common.showMore")}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
