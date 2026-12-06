import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchLatestPatch, fetchRecentBuilds, fetchRisingHeroes } from "../api.js";
import LoadingEye from "../components/LoadingEye.jsx";
import PatchKind from "../components/PatchKind.jsx";
import PlayerSearch from "../components/PlayerSearch.jsx";
import RecentMatch from "../components/RecentMatch.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { daysAgo, formatChange, formatDate, formatPercent } from "../utils/format.js";

function useData(fetcher) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => !cancelled && setState({ data, error: null }))
      .catch((err) => !cancelled && setState({ data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [fetcher]);
  return { ...state, loading: state.data === null && state.error === null };
}


function SectionHead({ title, to, linkText, children }) {
  return (
    <div className="home-section-head">
      <div>
        <h2>{title}</h2>
        {children && <p className="muted small">{children}</p>}
      </div>
      <Link to={to} className="home-section-link">
        {linkText} →
      </Link>
    </div>
  );
}

function RisingHeroCard({ hero }) {
  const heroRgb = (hero.color ?? [221, 102, 56]).join(", ");
  return (
    <Link to={`/builds/${hero.slug}`} className="top-hero rising-hero" style={{ "--hero-rgb": heroRgb }}>
      <div className="top-hero-art">{hero.card && <img src={hero.card} alt="" loading="lazy" />}</div>
      <div className="top-hero-info">
        <div className="top-hero-name">{hero.name}</div>
        <div className={`rising-change ${hero.change >= 0 ? "good" : "bad"}`}>{formatChange(hero.change)}</div>
        <div className="small muted">
          {formatPercent(hero.previous_win_rate)} → <span className="rising-now">{formatPercent(hero.win_rate)}</span>
        </div>
      </div>
    </Link>
  );
}

function SectionBody({ state, label, empty, children }) {
  if (state.loading) return <LoadingEye label={label} compact />;
  if (state.error) return <p className="status error">Не удалось загрузить: {state.error}</p>;
  if (empty) return <p className="status">{empty}</p>;
  return children;
}

export default function Home() {
  const rising = useData(fetchRisingHeroes);
  const builds = useData(fetchRecentBuilds);
  const patch = useData(fetchLatestPatch);
  // При первом открытии сайта заставка с глазом ждёт все три блока
  useInitialLoad(rising.loading || builds.loading || patch.loading);

  const risingPatch = rising.data?.patch;

  return (
    <section className="home">
      <div className="hero-banner">
        <h1>
          Статистика <span className="logo-accent">Deadlock</span>
        </h1>
        <p className="muted">Твои матчи, герои, сборки и патчи — в одном месте.</p>

        <PlayerSearch />
      </div>

      <div className="home-section">
        <SectionHead title="Герои на подъёме" to="/heroes" linkText="Все герои">
          {risingPatch
            ? `Кто прибавил в винрейте после патча от ${formatDate(risingPatch.date)} — по сравнению с неделей до него`
            : "Кто прибавил в винрейте после последнего патча"}
        </SectionHead>
        <SectionBody state={rising} label="Считаем винрейты" empty={rising.data?.heroes.length === 0 && "После патча пока мало матчей — загляни позже."}>
          <div className="rising-grid">
            {rising.data?.heroes.map((hero) => (
              <RisingHeroCard key={hero.hero_id} hero={hero} />
            ))}
          </div>
        </SectionBody>
      </div>

      <div className="home-section">
        <SectionHead title="Свежие сборки" to="/builds" linkText="Мета и сборки">
          Последние матчи {builds.data?.rank ?? "на высоких рангах"} — сборка самого богатого игрока матча
        </SectionHead>
        <SectionBody state={builds} label="Загружаем матчи" empty={builds.data?.items.length === 0 && "Свежих матчей пока нет."}>
          <ul className="match-list">
            {builds.data?.items.map((match) => (
              <RecentMatch key={match.match_id} match={match} showHero />
            ))}
          </ul>
        </SectionBody>
      </div>

      {patch.data && (
        <Link to="/patches" className={`patch-strip ${patch.data.kind}`}>
          <div className="patch-strip-text">
            <div className="signature-label">Последний патч</div>
            <div className="patch-strip-title">{patch.data.title}</div>
            <div className="patch-strip-meta">
              <time dateTime={patch.data.date}>{formatDate(patch.data.date)}</time>
              <span className="muted"> · {daysAgo(patch.data.date)} · </span>
              <PatchKind kind={patch.data.kind} />
            </div>
          </div>
          <span className="patch-strip-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      )}
    </section>
  );
}
