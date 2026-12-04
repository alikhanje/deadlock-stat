import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { fetchMatch } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import { formatDuration, formatSouls } from "../utils/format.js";
import { useInitialLoad } from "../initialLoad.jsx";
import LoadingEye from "../components/LoadingEye.jsx";


function ItemIcon({ item }) {
  return (
    <img
      className={`item-icon slot-${item.slot}`}
      src={item.image}
      alt={item.name}
      title={item.name} // всплывающая подсказка с названием при наведении
      width={32}
      height={32}
      loading="lazy"
    />
  );
}

function TeamTable({ team, highlightId }) {
  return (
    <div className={`team team-${team.team}`}>
      <div className="team-head">
        <h2>{team.name}</h2>
        <span className={team.won ? "good" : "bad"}>{team.won ? "Победа" : "Поражение"}</span>
        <span className="muted">
          {team.kills} убийств · <span className="souls">{formatSouls(team.net_worth)}</span> душ
        </span>
      </div>

      <div className="table-wrap">
        <table className="stats-table match-table">
          <thead>
            <tr>
              <th>Игрок</th>
              <th className="num">K / D / A</th>
              <th className="num">Души</th>
              <th className="num">Урон</th>
              <th className="num">Лечение</th>
              <th>Предметы</th>
            </tr>
          </thead>
          <tbody>
            {team.players.map((p) => (
              <tr key={p.account_id ?? p.hero_id} className={p.account_id === highlightId ? "highlight" : ""}>
                <td>
                  <div className="hero-cell">
                    <HeroIcon name={p.hero_name} image={p.hero_image} size={36} />
                    <div className="player-cell">
                      {/* Ник — ссылка на профиль игрока */}
                      {p.account_id ? (
                        <Link to={`/player/${p.account_id}`} className="player-link">
                          {p.name}
                        </Link>
                      ) : (
                        <span>{p.name}</span>
                      )}
                      <span className="muted small">
                        {p.hero_name} · ур. {p.level}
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
                <td>
                  <div className="item-list">
                    {p.items.map((item) => (
                      <ItemIcon key={item.id} item={item} />
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Match() {
  const { matchId } = useParams();
  // useSearchParams читает часть адреса после "?": /match/123?player=456
  const [searchParams] = useSearchParams();
  const highlightId = Number(searchParams.get("player")) || null;

  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useInitialLoad(loading); // если сайт открыли сразу на этой странице — заставка ждёт данные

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

  if (loading) return <LoadingEye label="Загружаем матч" />;
  if (error) return <p className="status error">Не удалось загрузить матч: {error}</p>;

  const date = new Date(match.start_time * 1000).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section className="match-page">
      <div className="page-head">
        <h1>Матч #{match.match_id}</h1>
        <p className="muted">
          {match.mode} · {formatDuration(match.duration_s)} · {date}
        </p>
      </div>

      {match.teams.map((team) => (
        <TeamTable key={team.team} team={team} highlightId={highlightId} />
      ))}
    </section>
  );
}
