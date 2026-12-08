import { memo } from "react";

function LineupRow({ heroes, label }) {
  return (
    <div className="lineup-row" aria-label={label}>
      {heroes.map((hero, index) => (
        <img
          key={`${hero.slug ?? hero.name}-${index}`}
          className={`lineup-hero${hero.is_player ? " is-player" : ""}`}
          src={hero.image}
          alt={hero.name}
          title={hero.is_player ? `${hero.name} — этот игрок` : hero.name}
          width={24}
          height={24}
          loading="lazy"
        />
      ))}
    </div>
  );
}

function MatchLineup({ lineup }) {
  return (
    <div className="match-lineup">
      <LineupRow heroes={lineup.allies} label="Союзники" />
      <LineupRow heroes={lineup.enemies} label="Соперники" />
    </div>
  );
}

export default memo(MatchLineup);
