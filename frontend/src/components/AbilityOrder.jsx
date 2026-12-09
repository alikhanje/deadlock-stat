import { memo } from "react";
import { formatDuration, formatNumber, formatPercent, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";

function AbilityOrder({ abilities, order }) {
  const { t } = useI18n();
  const slotById = Object.fromEntries(abilities.map((ability) => [ability.id, ability.slot]));
  const { steps, opener } = order;

  return (
    <div className="ability-order">
      {opener && (
        <div className="ability-order-summary">
          <span>
            <strong>{opener.abilities.map((id) => slotById[id] ?? "?").join(" → ")}</strong>
            <span className="muted"> {t("ability.opener")}</span>
          </span>
          <span>
            <strong className={winRateClass(opener.win_rate)}>{formatPercent(opener.win_rate)}</strong>
            <span className="muted"> {t("common.winRate")}</span>
          </span>
          <span>
            <strong>{opener.share}%</strong>
            <span className="muted"> {t("ability.players")}</span>
          </span>
          <span>
            <strong>{formatNumber(opener.matches)}</strong>
            <span className="muted"> {t("common.matches")}</span>
          </span>
        </div>
      )}

      <div className="ability-grid-wrap">
        <table className="ability-grid">
          <tbody>
            {abilities.map((ability) => (
              <tr key={ability.id} className={`ability-row ability-slot-${ability.slot}`}>
                <th scope="row">
                  <span className="ability-label" title={ability.name}>
                    <img src={ability.image} alt="" width={30} height={30} loading="lazy" />
                    <span>{ability.name}</span>
                  </span>
                </th>
                {steps.map((step, index) => (
                  <td key={index}>
                    {step.ability_id === ability.id ? (
                      <span
                        className="ability-cell filled"
                        title={t("ability.step", { n: index + 1, name: ability.name, time: formatDuration(step.avg_time_s) })}
                      >
                        {index + 1}
                      </span>
                    ) : (
                      <span className="ability-cell" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="ability-took">
              <th scope="row" title={t("ability.tookHint")}>
                {t("ability.took")}
              </th>
              {steps.map((step, index) => (
                <td key={index} title={t("common.matchesCount", { n: formatNumber(step.matches) })}>
                  {step.took}%
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default memo(AbilityOrder);
