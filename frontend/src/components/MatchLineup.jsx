import { memo } from "react";
import { useI18n } from "../i18n.jsx";

function LineupRow({ heroes, label }) {
  const { t } = useI18n();
  return (
    <div className="lineup-row" aria-label={label}>
      {heroes.map((hero, index) => (
        <img
          key={`${hero.slug ?? hero.name}-${index}`}
          className={`lineup-hero${hero.is_player ? " is-player" : ""}`}
          src={hero.image}
          alt={hero.name}
          title={hero.is_player ? t("lineup.thisPlayer", { name: hero.name }) : hero.name}
          width={24}
          height={24}
          loading="lazy"
        />
      ))}
    </div>
  );
}

function MatchLineup({ lineup }) {
  const { t } = useI18n();
  return (
    <div className="match-lineup">
      <LineupRow heroes={lineup.allies} label={t("lineup.allies")} />
      <LineupRow heroes={lineup.enemies} label={t("lineup.enemies")} />
    </div>
  );
}

export default memo(MatchLineup);
