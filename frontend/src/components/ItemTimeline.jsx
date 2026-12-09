import { memo } from "react";
import ItemIcon from "./ItemIcon.jsx";
import { formatDuration } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

function describe(entry, t) {
  const bought = t("timeline.bought", { name: entry.name, time: formatDuration(entry.bought_s) });
  const time = formatDuration(entry.sold_s);
  if (entry.status === "upgraded") {
    return entry.upgraded_into
      ? t("timeline.upgradedInto", { bought, into: entry.upgraded_into, time })
      : t("timeline.upgraded", { bought, time });
  }
  if (entry.status === "sold") return t("timeline.sold", { bought, time });
  return bought;
}


function ItemTimeline({ timeline }) {
  const { t } = useI18n();
  return (
    <ol className="item-timeline" aria-label={t("timeline.label")}>
      {timeline.map((entry, index) => (
        <li key={`${entry.id}-${entry.bought_s}-${index}`} className={`timeline-item ${entry.status}`}>
          <ItemIcon item={entry} size={30} title={describe(entry, t)} />
          <span className="timeline-time">{Math.floor(entry.bought_s / 60)}m</span>
        </li>
      ))}
    </ol>
  );
}

export default memo(ItemTimeline);
