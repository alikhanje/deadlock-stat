import { Link } from "react-router-dom";
import HeroIcon from "./HeroIcon.jsx";
import { formatDuration, formatSouls, timeAgo } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

const ARROWS = { up: "▲", down: "▼", flat: "–" };

function trendClass(good) {
  if (good === true) return "good";
  if (good === false) return "bad";
  return "flat";
}

function formatScore(value) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value)}%`;
}

function Trend({ trend }) {
  return (
    <span className={`trend ${trendClass(trend.good)}`} aria-hidden="true">
      {ARROWS[trend.direction]}
    </span>
  );
}

function FormBadge({ match }) {
  const { t } = useI18n();
  const { form } = match;
  if (!form || form.direction === "flat") return null;

  const score = formatScore(form.score);
  const title = form.by_hero
    ? t("match.formHero", { score, hero: match.hero_name })
    : t("match.formAll", { score });

  return (
    <span className={`form-badge ${trendClass(form.good)}`} title={title} aria-label={title} role="img">
      {ARROWS[form.direction]}
    </span>
  );
}

export default function MatchRow({ match, accountId }) {
  const { t } = useI18n();
  const result = match.won ? "win" : "loss";
  const peers = match.souls_vs_peers;
  const soulsTitle = peers
    ? t("match.soulsPeers", {
        hero: match.hero_name,
        time: formatDuration(match.duration_s),
        souls: formatSouls(peers.peers),
        diff: formatScore(peers.diff),
      })
    : undefined;

  return (
    <li>
      <Link to={`/match/${match.match_id}?player=${accountId}`} className={`match-row ${result}`}>
        <div className="match-hero">
          <span className="match-avatar">
            <HeroIcon name={match.hero_name} image={match.hero_image} size={44} />
            <FormBadge match={match} />
          </span>
          <div>
            <div className="match-hero-name">{match.hero_name}</div>
            <div className="muted small">{t(`mode.${match.mode}`)}</div>
          </div>
        </div>

        <div className="match-result">
          <div className={match.won ? "good" : "bad"}>{match.won ? t("common.win") : t("common.loss")}</div>
          <div className="muted small">{timeAgo(match.start_time)}</div>
        </div>

        <div className="match-kda">
          <div>
            {match.kills} <span className="muted">/</span> <span className="bad">{match.deaths}</span>{" "}
            <span className="muted">/</span> {match.assists}
          </div>
          <div className="muted small">K / D / A</div>
        </div>

        <div className="match-stat" title={soulsTitle}>
          <div className="souls">
            {peers && peers.direction !== "flat" && <Trend trend={peers} />} {formatSouls(match.net_worth)}
          </div>
          <div className="muted small">{t("common.souls")}</div>
        </div>

        <div className="match-stat">
          <div>{formatDuration(match.duration_s)}</div>
          <div className="muted small">{t("common.time")}</div>
        </div>
      </Link>
    </li>
  );
}
