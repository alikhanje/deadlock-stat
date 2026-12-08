import { memo } from "react";
import ItemIcon from "./ItemIcon.jsx";
import { formatDuration } from "../utils/format.js";

function describe(entry) {
  const bought = `${entry.name} — куплен на ${formatDuration(entry.bought_s)}`;
  if (entry.status === "upgraded") {
    const into = entry.upgraded_into ? ` в ${entry.upgraded_into}` : "";
    return `${bought}, улучшен${into} на ${formatDuration(entry.sold_s)}`;
  }
  if (entry.status === "sold") return `${bought}, продан на ${formatDuration(entry.sold_s)}`;
  return bought;
}


function ItemTimeline({ timeline }) {
  return (
    <ol className="item-timeline" aria-label="Порядок покупки предметов">
      {timeline.map((entry, index) => (
        <li key={`${entry.id}-${entry.bought_s}-${index}`} className={`timeline-item ${entry.status}`}>
          <ItemIcon item={entry} size={30} title={describe(entry)} />
          <span className="timeline-time">{Math.floor(entry.bought_s / 60)}m</span>
        </li>
      ))}
    </ol>
  );
}

export default memo(ItemTimeline);
