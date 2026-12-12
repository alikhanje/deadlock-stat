import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { fetchMatch } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import { formatDuration, formatSouls } from "../utils/format.js";
import { getLocale, useI18n } from "../i18n.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import ItemIcon from "../components/ItemIcon.jsx";
import ItemTimeline from "../components/ItemTimeline.jsx";
import { usePageMeta } from "../usePageMeta.js";

function PlayerItems({ player }) {
  const { t } = useI18n();
  if (player.timeline?.length > 0) return <ItemTimeline timeline={player.timeline} />;
  if (player.items.length > 0)
    return (
      <div className="item-list">
        {player.items.map((item) => (
          <ItemIcon key={item.id} item={item} />
        ))}
      </div>
    );
  return <span className="muted small">{t("common.noItems")}</span>;
}

function PlayerRows({ player: p, highlighted }) {
  const { t } = useI18n();
  const name = p.name ?? t("player.hidden");
  const rowClass = highlighted ? "highlight" : "";
  return (
    <tbody className="player-rows">
      <tr className={rowClass}>
        <td>
          <div className="hero-cell">
            <HeroIcon name={p.hero_name} image={p.hero_image} size={36} />
            <div className="player-cell">
              {p.account_id ? (
                <Link to={`/player/${p.account_id}`} className="player-link">
                  {name}
                </Link>
              ) : (
                <span>{name}</span>
              )}
              <span className="muted small">
                {p.hero_slug ? (
                  <Link to={`/builds/${p.hero_slug}`} className="hero-name-link">
                    {p.hero_name}
                  </Link>
                ) : (
                  p.hero_name
                )}{" "}
                · {t("match.level", { n: p.level })}
              </span>
            </div>
          </div>
        </td>
        <td className="num">
          {p.kills} / <span className="bad">{p.deaths}</span> / {p.assists}
        </td>
        <td className="num souls">{formatSouls(p.net_worth)}</td>
        <td className="num">{formatSouls(p.player_damage)}</td>
        <td className="num">{formatSouls(p.healing)}</td>
      </tr>
      <tr className={`timeline-row ${rowClass}`}>
        <td colSpan={5}>
          <PlayerItems player={p} />
        </td>
      </tr>
    </tbody>
  );
}

function TeamTable({ team, highlightId }) {
  const { t } = useI18n();
  return (
    <div className={`team team-${team.team}`}>
      <div className="team-head">
        <h2>{team.name}</h2>
        <span className={team.won ? "good" : "bad"}>{team.won ? t("common.win") : t("common.loss")}</span>
        <span className="muted">
          {t("match.kills", { n: team.kills })} · <span className="souls">{formatSouls(team.net_worth)}</span> {t("match.soulsUnit")}
        </span>
      </div>

      <div className="table-wrap">
        <table className="stats-table match-table">
          <thead>
            <tr>
              <th>{t("match.player")}</th>
              <th className="num">K / D / A</th>
              <th className="num">{t("match.souls")}</th>
              <th className="num">{t("match.damage")}</th>
              <th className="num">{t("match.healing")}</th>
            </tr>
          </thead>
          {team.players.map((p) => (
            <PlayerRows key={p.account_id ?? p.hero_id} player={p} highlighted={p.account_id === highlightId} />
          ))}
        </table>
      </div>
    </div>
  );
}

export default function Match() {
  const { matchId } = useParams();
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const highlightId = Number(searchParams.get("player")) || null;

  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useInitialLoad(loading);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchMatch(matchId)
      .then((data) => !cancelled && setMatch(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [matchId]);

  usePageMeta(t("seo.match.title", { id: matchId }), t("seo.match.description", { id: matchId }));

  if (loading) return <LoadingEye label={t("match.loading")} />;
  if (error) return <p className="status error">{t("match.failed", { error })}</p>;

  const date = new Date(match.start_time * 1000).toLocaleString(getLocale(), {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section className="match-page">
      <div className="page-head">
        <h1>{t("match.title", { id: match.match_id })}</h1>
        <p className="muted">
          {t(`mode.${match.mode}`)} · {formatDuration(match.duration_s)} · {date}
        </p>
      </div>

      {match.teams.map((team) => (
        <TeamTable key={team.team} team={team} highlightId={highlightId} />
      ))}
    </section>
  );
}
