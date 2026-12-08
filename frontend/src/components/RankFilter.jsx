import { memo } from "react";

function RankFilter({ ranks, tier, onChange }) {
  return (
    <div className="rank-filter" role="group" aria-label="Ранг">
      <button
        type="button"
        className={"rank-chip" + (tier == null ? " active" : "")}
        onClick={() => onChange(null)}
      >
        Все ранги
      </button>
      {ranks.map((rank) => (
        <button
          key={rank.tier}
          type="button"
          className={"rank-chip" + (rank.tier === tier ? " active" : "")}
          style={{ "--rank-color": rank.color }}
          onClick={() => onChange(rank.tier)}
        >
          <img src={rank.image} alt="" width={22} height={22} loading="lazy" />
          {rank.name}
        </button>
      ))}
    </div>
  );
}

export default memo(RankFilter);
