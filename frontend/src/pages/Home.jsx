import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DEFAULT_REGION,
  fetchLatestPatch,
  fetchLeaderboard,
  fetchPopularBuilds,
  fetchRecentBuilds,
  fetchRisingHeroes,
  fetchSummary,
} from "../api.js";
import LeaderboardTable from "../components/LeaderboardTable.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import PatchKind from "../components/PatchKind.jsx";
import PlayerSearch from "../components/PlayerSearch.jsx";
import PopularBuild from "../components/PopularBuild.jsx";
import RecentMatch from "../components/RecentMatch.jsx";
import RegionPicker from "../components/RegionPicker.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { daysAgo, formatChange, formatCompact, formatDate, formatNumber, formatPercent } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";
import { usePageMeta } from "../usePageMeta.js";
import { Ornament, useFestiveWelcome } from "../festive/festive.jsx";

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
  const { t } = useI18n();
  if (state.loading) return <LoadingEye label={label} compact />;
  if (state.error) return <p className="status error">{t("common.loadFailed", { error: state.error })}</p>;
  if (empty) return <p className="status">{empty}</p>;
  return children;
}

function PopularBuilds() {
  const { t } = useI18n();
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    fetchPopularBuilds()
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((err) => !cancelled && setState({ data: null, error: err.message, loading: false }));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div className="home-section">
      <div className="home-section-head">
        <div>
          <h2>{t("home.popularTitle")}</h2>
          <p className="muted small">
            {t("home.popularHint", {
              rank: state.data?.rank ?? "Ascendant+",
              minutes: state.data?.min_duration_min ?? 25,
              days: state.data?.days ?? 7,
              cost: state.data?.min_cost ?? 3200,
            })}
          </p>
        </div>
        <button
          type="button"
          className="home-section-link link-button"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={state.loading}
        >
          {t("home.otherHeroes")}
        </button>
      </div>
      <SectionBody state={state} label={t("home.popularLoading")} empty={state.data?.items.length === 0 && t("home.popularEmpty")}>
        <ul className="popular-builds">
          {state.data?.items.map((build) => (
            <PopularBuild key={build.hero.slug} build={build} />
          ))}
        </ul>
      </SectionBody>
    </div>
  );
}

const LEADERBOARD_PREVIEW = 10;

function LeaderboardPreview() {
  const { t } = useI18n();
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: current.data === null, error: null }));
    fetchLeaderboard(region, 0, LEADERBOARD_PREVIEW)
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((err) => !cancelled && setState({ data: null, error: err.message, loading: false }));
    return () => {
      cancelled = true;
    };
  }, [region]);

  const linkTo = region === DEFAULT_REGION ? "/leaderboard" : `/leaderboard?region=${region}`;
  const updating = state.data !== null && state.data.region !== region;

  return (
    <div className="home-section home-leaderboard">
      <SectionHead title={t("nav.leaderboard")} to={linkTo} linkText={t("home.fullLeaderboard")}>
        {t("home.leaderboardHint", { n: LEADERBOARD_PREVIEW })}
      </SectionHead>
      {state.data && <RegionPicker regions={state.data.regions} region={region} onChange={setRegion} />}
      <SectionBody state={state} label={t("leaderboard.loading")} empty={state.data?.items.length === 0 && t("leaderboard.empty")}>
        <div className={updating ? "is-updating" : undefined}>
          <LeaderboardTable rows={state.data?.items ?? []} />
        </div>
      </SectionBody>
    </div>
  );
}

function WelcomeBanner() {
  const { t } = useI18n();
  const welcome = useFestiveWelcome();
  const summary = useData(fetchSummary);
  const matches = summary.data?.matches;

  return (
    <div className="welcome">
      <Ornament />
      <div className="welcome-body">
        <div className="signature-label">{welcome.label}</div>
        <h1>{welcome.title}</h1>
        <p className="welcome-text">
          <span className="logo-accent">Deadlock Stat</span> {t("home.welcomeText")}
        </p>
        <PlayerSearch />
      </div>

      <div className="welcome-footer">
        <div className="welcome-stat" title={matches ? t("common.matchesCount", { n: formatNumber(matches) }) : undefined}>
          <span className="welcome-stat-icon" aria-hidden="true">◈</span>
          {t("home.analyzed")}{" "}
          <strong>{summary.error ? "—" : matches ? formatCompact(matches) : "…"}</strong>
          <span className="muted"> {t("home.analyzedSuffix", { days: summary.data?.days ?? 7 })}</span>
        </div>
        <div className="welcome-source muted">
          {t("home.source")}{" "}
          <a href="https://deadlock-api.com" target="_blank" rel="noreferrer">
            deadlock-api.com
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { t } = useI18n();
  usePageMeta(t("seo.home.title"), t("seo.home.description"));
  const rising = useData(fetchRisingHeroes);
  const builds = useData(fetchRecentBuilds);
  const patch = useData(fetchLatestPatch);
  useInitialLoad(rising.loading || builds.loading || patch.loading);

  const risingPatch = rising.data?.patch;

  return (
    <section className="home">
      <WelcomeBanner />

      <div className="home-section">
        <SectionHead title={t("home.risingTitle")} to="/heroes" linkText={t("home.allHeroes")}>
          {risingPatch ? t("home.risingHintPatch", { date: formatDate(risingPatch.date) }) : t("home.risingHint")}
        </SectionHead>
        <SectionBody state={rising} label={t("home.risingLoading")} empty={rising.data?.heroes.length === 0 && t("home.risingEmpty")}>
          <div className="rising-grid">
            {rising.data?.heroes.map((hero) => (
              <RisingHeroCard key={hero.hero_id} hero={hero} />
            ))}
          </div>
        </SectionBody>
      </div>

      <div className="home-section">
        <SectionHead title={t("home.recentTitle")} to="/builds" linkText={t("home.metaLink")}>
          {t("home.recentHint", { rank: builds.data?.rank ?? "Ascendant+" })}
        </SectionHead>
        <SectionBody state={builds} label={t("home.matchesLoading")} empty={builds.data?.items.length === 0 && t("home.recentEmpty")}>
          <ul className="match-list">
            {builds.data?.items.map((match) => (
              <RecentMatch key={match.match_id} match={match} showHero />
            ))}
          </ul>
        </SectionBody>
      </div>

      <LeaderboardPreview />

      <PopularBuilds />

      {patch.data && (
        <Link to="/patches" className={`patch-strip ${patch.data.kind}`}>
          <div className="patch-strip-text">
            <div className="signature-label">{t("patch.latest")}</div>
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
