import { Link } from "react-router-dom";
import HeroIcon from "./HeroIcon.jsx";
import ItemIcon from "./ItemIcon.jsx";
import ItemTimeline from "./ItemTimeline.jsx";
import MatchLineup from "./MatchLineup.jsx";
import { formatDuration, formatSouls, timeAgo } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";


export default function RecentMatch({ match, showHero = false }) {
  const { t } = useI18n();
  const hero = showHero ? match.hero : null;
  const playerName = match.name ?? t("player.hidden");
  const hasTimeline = match.timeline?.length > 0;

  return (
    <li>
      <Link
        to={`/match/${match.match_id}?player=${match.account_id}`}
        className={`recent-match ${match.won ? "win" : "loss"}${hasTimeline ? " has-timeline" : ""}${match.lineup ? " has-lineup" : ""}`}
      >
        <div className="recent-player">
          {hero ? (
            <HeroIcon name={hero.name} image={hero.image} size={40} />
          ) : match.avatar ? (
            <img className="avatar avatar-sm" src={match.avatar} alt="" />
          ) : (
            <span className="avatar avatar-sm avatar-empty" />
          )}
          <div className="recent-player-text">
            <div className="recent-player-name">
              {hero ? (
                <>
                  {hero.name} <span className="muted">· {playerName}</span>
                </>
              ) : (
                playerName
              )}
            </div>
            <div className="small">
              <span className={match.won ? "good" : "bad"}>{match.won ? t("common.win") : t("common.loss")}</span>
              <span className="muted"> · {timeAgo(match.start_time)}</span>
            </div>
          </div>
        </div>

        {match.lineup && <MatchLineup lineup={match.lineup} />}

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

        {hasTimeline ? (
          <ItemTimeline timeline={match.timeline} />
        ) : match.items.length > 0 ? (
          <div className="item-list">
            {match.items.map((item) => (
              <ItemIcon key={item.id} item={item} size={28} />
            ))}
          </div>
        ) : (
          <div className="muted small">{t("common.noItems")}</div>
        )}
      </Link>
    </li>
  );
}
