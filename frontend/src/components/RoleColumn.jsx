import { memo, useState } from "react";
import { Link } from "react-router-dom";
import TierBadge from "./TierBadge.jsx";
import { formatNumber, formatPercent, formatShortNumber, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

const PREVIEW = 5;

const ICONS = {
  spirit_carry: <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />,
  gun_carry: (
    <>
      <circle cx="12" cy="12" r="7" fill="none" strokeWidth="2" />
      <path d="M12 2v6M12 16v6M2 12h6M16 12h6" fill="none" strokeWidth="2" />
    </>
  ),
  support: <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" />,
  tank: <path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" />,
  flex: (
    <path
      d="M4 7h11l-3-3M20 17H9l3 3M15 7l3 3M9 17l-3-3"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

function RoleIcon({ role }) {
  return (
    <span className={`role-icon role-${role}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" strokeWidth="0">
        {ICONS[role] ?? ICONS.flex}
      </svg>
    </span>
  );
}

function RoleHeroRow({ hero, place }) {
  const { t } = useI18n();
  return (
    <li>
      <Link to={`/builds/${hero.slug}`} className="role-hero">
        <span className="role-hero-art">
          <img src={hero.image} alt="" width={52} height={52} loading="lazy" />
          <span className="role-hero-place">{place}</span>
        </span>
        <span className="role-hero-body">
          <span className="role-hero-name">{hero.name}</span>
          <span className="role-hero-stats small">
            <span title={t("common.matchesCount", { n: formatNumber(hero.matches) })}>{formatShortNumber(hero.matches)}</span>
            <span className="muted"> · </span>
            <span className={winRateClass(hero.win_rate)}>{formatPercent(hero.win_rate)}</span>
          </span>
        </span>
        <TierBadge tier={hero.tier} rating={hero.rating} />
        <span className={`role-hero-bar tier-${hero.tier.toLowerCase()}`} aria-hidden="true">
          <span style={{ width: `${hero.rating}%` }} />
        </span>
      </Link>
    </li>
  );
}

function RoleColumn({ category, heroes }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? heroes : heroes.slice(0, PREVIEW);

  return (
    <section className="role-column">
      <div className="role-column-head">
        <RoleIcon role={category.key} />
        <h3>{t(`role.${category.key}`)}</h3>
        {heroes.length > PREVIEW && (
          <button type="button" className="role-more" onClick={() => setExpanded(!expanded)}>
            {expanded ? t("role.collapse") : t("role.all", { n: heroes.length })}
          </button>
        )}
      </div>
      <div className="role-column-legend muted small">{t("role.legend")}</div>
      <ol className="role-heroes">
        {visible.map((hero, index) => (
          <RoleHeroRow key={hero.hero_id} hero={hero} place={index + 1} />
        ))}
      </ol>
    </section>
  );
}

export default memo(RoleColumn);
