import { memo } from "react";
import { formatDuration, formatPercent, winRateClass } from "../utils/format.js";

function AbilityOrder({ abilities, order }) {
  const slotById = Object.fromEntries(abilities.map((ability) => [ability.id, ability.slot]));
  const { steps, opener } = order;

  return (
    <div className="ability-order">
      {opener && (
        <div className="ability-order-summary">
          <span>
            <strong>{opener.abilities.map((id) => slotById[id] ?? "?").join(" → ")}</strong>
            <span className="muted"> старт</span>
          </span>
          <span>
            <strong className={winRateClass(opener.win_rate)}>{formatPercent(opener.win_rate)}</strong>
            <span className="muted"> винрейт</span>
          </span>
          <span>
            <strong>{opener.share}%</strong>
            <span className="muted"> игроков</span>
          </span>
          <span>
            <strong>{opener.matches.toLocaleString("ru-RU")}</strong>
            <span className="muted"> матчей</span>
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
                        title={`Шаг ${index + 1}: ${ability.name}, в среднем на ${formatDuration(step.avg_time_s)}`}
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
              <th scope="row" title="Сколько игроков с предыдущего шага выбрали именно это продолжение">
                Выбрали
              </th>
              {steps.map((step, index) => (
                <td key={index} title={`${step.matches.toLocaleString("ru-RU")} матчей`}>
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
