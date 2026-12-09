import { memo } from "react";

function RegionPicker({ regions, region, onChange }) {
  return (
    <div className="rank-filter" role="group" aria-label="Регион">
      {regions.map((item) => (
        <button
          key={item.id}
          type="button"
          className={"rank-chip" + (item.id === region ? " active" : "")}
          onClick={() => onChange(item.id)}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}

export default memo(RegionPicker);
