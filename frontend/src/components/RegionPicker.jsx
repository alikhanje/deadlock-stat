import { memo } from "react";
import { useI18n } from "../i18n.jsx";

function RegionPicker({ regions, region, onChange }) {
  const { t } = useI18n();
  return (
    <div className="rank-filter" role="group" aria-label={t("region.label")}>
      {regions.map((item) => (
        <button
          key={item.id}
          type="button"
          className={"rank-chip" + (item.id === region ? " active" : "")}
          onClick={() => onChange(item.id)}
        >
          {t(`region.${item.id}`)}
        </button>
      ))}
    </div>
  );
}

export default memo(RegionPicker);
