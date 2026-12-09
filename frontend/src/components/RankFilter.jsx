import { memo } from "react";
import { useI18n } from "../i18n.jsx";

function RankFilter({ ranks, tier, onChange }) {
  const { t } = useI18n();
  return (
    <div className="rank-filter" role="group" aria-label={t("rank.label")}>
      <button
        type="button"
        className={"rank-chip" + (tier == null ? " active" : "")}
        onClick={() => onChange(null)}
      >
        {t("rank.all")}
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
