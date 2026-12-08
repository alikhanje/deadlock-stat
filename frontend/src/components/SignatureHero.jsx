import { Link } from "react-router-dom";
import { formatPercent, winRateClass } from "../utils/format.js";

const REASONS = {
  best_main: "Лучший результат среди основных героев",
  most_played: "Больше всего матчей",
};

export default function SignatureHero({ hero }) {
  return (
    <div className="signature">
      <div className="signature-art">
        {hero.card && <img src={hero.card} alt={hero.name} />}
      </div>

      <div className="signature-info">
        <div className="signature-label">Сигнатурный герой</div>
        <div className="signature-name">{hero.name}</div>
        {REASONS[hero.reason] && <div className="signature-reason muted small">{REASONS[hero.reason]}</div>}

        <div className="signature-stats">
          <div>
            <div className="stat-value">{hero.matches}</div>
            <div className="stat-label">матчей</div>
          </div>
          <div>
            <div className={`stat-value ${winRateClass(hero.win_rate)}`}>{formatPercent(hero.win_rate)}</div>
            <div className="stat-label">винрейт</div>
          </div>
          <div>
            <div className="stat-value">{hero.kda.toFixed(2)}</div>
            <div className="stat-label">KDA</div>
          </div>
        </div>


        <div className="share">
          <div className="share-bar">
            <div className="share-fill" style={{ width: `${hero.share}%` }} />
          </div>
          <div className="muted small">{formatPercent(hero.share)} всех матчей игрока</div>
        </div>

        {hero.slug && (
          <Link to={`/builds/${hero.slug}`} className="signature-link">
            Сборки на {hero.name} →
          </Link>
        )}
      </div>
    </div>
  );
}
