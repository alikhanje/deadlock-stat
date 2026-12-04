import { Link } from "react-router-dom";
import HeroIcon from "./HeroIcon.jsx";
import { formatDuration, formatSouls, timeAgo } from "../utils/format.js";

export default function MatchRow({ match, accountId }) {
  const result = match.won ? "win" : "loss";

  return (
    <li>
      <Link to={`/match/${match.match_id}?player=${accountId}`} className={`match-row ${result}`}>
        <div className="match-hero">
          <HeroIcon name={match.hero_name} image={match.hero_image} size={44} />
          <div>
            <div className="match-hero-name">{match.hero_name}</div>
            <div className="muted small">{match.mode}</div>
          </div>
        </div>

        <div className="match-result">
          <div className={match.won ? "good" : "bad"}>{match.won ? "Победа" : "Поражение"}</div>
          <div className="muted small">{timeAgo(match.start_time)}</div>
        </div>

        <div className="match-kda">
          <div>
            {match.kills} <span className="muted">/</span> <span className="bad">{match.deaths}</span>{" "}
            <span className="muted">/</span> {match.assists}
          </div>
          <div className="muted small">K / D / A</div>
        </div>

        <div className="match-stat">
          <div className="souls">{formatSouls(match.net_worth)}</div>
          <div className="muted small">души</div>
        </div>

        <div className="match-stat">
          <div>{formatDuration(match.duration_s)}</div>
          <div className="muted small">время</div>
        </div>
      </Link>
    </li>
  );
}
