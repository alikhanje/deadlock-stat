import { memo } from "react";
import { Link } from "react-router-dom";
import HeroIcon from "./HeroIcon.jsx";
import { useI18n } from "../i18n.jsx";

function PlayerName({ row }) {
  const { t } = useI18n();
  const avatar = row.avatar ? (
    <img className="avatar avatar-sm" src={row.avatar} alt="" loading="lazy" />
  ) : (
    <span className="avatar avatar-sm leaderboard-avatar-empty" aria-hidden="true" />
  );

  if (!row.account_id) {
    return (
      <span className="hero-cell" title={t("leaderboard.unresolved")}>
        {avatar}
        <span className="leaderboard-name">{row.name}</span>
      </span>
    );
  }
  return (
    <Link to={`/player/${row.account_id}`} className="hero-cell hero-link">
      {avatar}
      <span className="leaderboard-name">{row.name}</span>
    </Link>
  );
}

function LeaderboardTable({ rows }) {
  const { t } = useI18n();
  return (
    <div className="table-wrap leaderboard-wrap">
      <table className="stats-table leaderboard-table">
        <thead>
          <tr>
            <th className="num">#</th>
            <th>{t("leaderboard.player")}</th>
            <th>{t("leaderboard.rank")}</th>
            <th>{t("leaderboard.heroes")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.place}:${row.name}`}>
              <td className={"num leaderboard-place" + (row.place <= 3 ? ` top-${row.place}` : "")}>{row.place}</td>
              <td>
                <PlayerName row={row} />
              </td>
              <td>
                {row.rank ? (
                  <span className="leaderboard-rank" style={{ color: row.rank.color }}>
                    <img src={row.rank.image} alt="" width={26} height={26} loading="lazy" />
                    <span>
                      {row.rank.name} {row.rank.subrank}
                    </span>
                  </span>
                ) : (
                  <span className="muted">—</span>
                )}
              </td>
              <td>
                <span className="leaderboard-heroes">
                  {row.heroes.map((hero) => (
                    <Link key={hero.slug} to={`/builds/${hero.slug}`} title={hero.name}>
                      <HeroIcon name={hero.name} image={hero.image} size={30} />
                    </Link>
                  ))}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default memo(LeaderboardTable);
