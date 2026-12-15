import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchHeroAbilityOrder, fetchHeroBuild, fetchHeroBuildMatches, fetchHeroCommunityBuilds, fetchHeroPopularBuild } from "../api.js";
import AbilityOrder from "../components/AbilityOrder.jsx";
import CommunityBuilds from "../components/CommunityBuilds.jsx";
import HeroBackdrop from "../components/HeroBackdrop.jsx";
import ItemIcon from "../components/ItemIcon.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import PopularBuild from "../components/PopularBuild.jsx";
import RecentMatch from "../components/RecentMatch.jsx";
import TierBadge from "../components/TierBadge.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { formatNumber, formatPercent, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";
import { usePageMeta } from "../usePageMeta.js";

function ItemStage({ stage }) {
  const { t } = useI18n();
  return (
    <div className="item-stage">
      <h3 className="item-stage-title">{t(`stage.${stage.key}`)}</h3>
      {stage.items.length === 0 ? (
        <p className="muted small">{t("common.noData")}</p>
      ) : (
        <ul className="item-stage-list">
          {stage.items.map((item) => (
            <li key={item.id} className="item-stat">
              <ItemIcon item={item} size={40} />
              <div className="item-stat-body">
                <div className="item-stat-name">{item.name}</div>
                <div className="share-bar">
                  <div className="share-fill" style={{ width: `${item.share}%` }} />
                </div>
              </div>
              <div className="item-stat-nums">
                <div>{formatPercent(item.share)}</div>
                <div className={`small ${winRateClass(item.win_rate)}`}>{formatPercent(item.win_rate)} WR</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function BuildHero() {
  const { heroSlug } = useParams();
  const { t } = useI18n();

  const [build, setBuild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useInitialLoad(loading);

  const [matches, setMatches] = useState(null);
  const [matchesError, setMatchesError] = useState(null);

  const [popular, setPopular] = useState(null);
  const [popularError, setPopularError] = useState(null);

  const [community, setCommunity] = useState(null);
  const [communityError, setCommunityError] = useState(null);

  const [abilities, setAbilities] = useState(null);
  const [abilitiesError, setAbilitiesError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setMatches(null);
    setMatchesError(null);
    setPopular(null);
    setPopularError(null);
    setCommunity(null);
    setCommunityError(null);
    setAbilities(null);
    setAbilitiesError(null);

    fetchHeroBuild(heroSlug)
      .then((data) => !cancelled && setBuild(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    fetchHeroPopularBuild(heroSlug)
      .then((data) => !cancelled && setPopular(data))
      .catch((err) => !cancelled && setPopularError(err.message));

    fetchHeroCommunityBuilds(heroSlug)
      .then((data) => !cancelled && setCommunity(data))
      .catch((err) => !cancelled && setCommunityError(err.message));

    fetchHeroAbilityOrder(heroSlug)
      .then((data) => !cancelled && setAbilities(data))
      .catch((err) => !cancelled && setAbilitiesError(err.message));

    fetchHeroBuildMatches(heroSlug)
      .then((data) => !cancelled && setMatches(data.items))
      .catch((err) => !cancelled && setMatchesError(err.message));

    return () => {
      cancelled = true;
    };
  }, [heroSlug]);

  const heroName = build?.hero?.name;
  usePageMeta(
    heroName && t("seo.hero.title", { name: heroName }),
    heroName && t("seo.hero.description", { name: heroName }),
  );

  if (loading) return <LoadingEye label={t("hero.loading")} />;
  if (error) return <p className="status error">{t("common.loadFailed", { error })}</p>;

  const { hero } = build;
  const heroRgb = (hero.color ?? [221, 102, 56]).join(", ");
  const communityBuilds = <CommunityBuilds data={community} error={communityError} />;

  return (
    <section className="hero-page" style={{ "--hero-rgb": heroRgb }}>
      <HeroBackdrop key={hero.slug} hero={hero} />

      <Link to="/builds" className="back-link">
        {t("hero.back")}
      </Link>

      <div className="signature build-head">
        <div className="signature-art">{hero.card && <img src={hero.card} alt={hero.name} />}</div>
        <div className="signature-info">
          <div className="signature-label">
            {build.rank} · {t("common.days", { n: build.days })}
          </div>
          <h1 className="signature-name">{hero.name}</h1>
          <TierBadge tier={hero.tier} rating={hero.rating} />
          <div className="signature-stats">
            <div>
              <div className={`stat-value ${winRateClass(hero.win_rate)}`}>{formatPercent(hero.win_rate)}</div>
              <div className="stat-label">{t("common.winRate")}</div>
            </div>
            <div>
              <div className="stat-value">{formatPercent(hero.pick_rate)}</div>
              <div className="stat-label">{t("common.pickRate")}</div>
            </div>
            <div>
              <div className="stat-value">{formatNumber(hero.matches)}</div>
              <div className="stat-label">{t("common.matches")}</div>
            </div>
            <div>
              <div className="stat-value">{hero.kda.toFixed(2)}</div>
              <div className="stat-label">KDA</div>
            </div>
          </div>
        </div>
      </div>

      <h2 className="section-title">{t("hero.popular")}</h2>
      {popularError ? (
        <p className="status error">{t("hero.popularFailed", { error: popularError })}</p>
      ) : popular === null ? (
        <LoadingEye label={t("hero.popularLoading")} compact />
      ) : popular.build === null ? (
        <div className="popular-build hero-popular-build">
          <p className="muted">{t("hero.popularEmpty")}</p>
          {communityBuilds}
        </div>
      ) : (
        <ul className="popular-builds hero-popular-build">
          <PopularBuild build={popular.build} hero={hero} showHero={false}>
            {communityBuilds}
          </PopularBuild>
        </ul>
      )}

      <h2 className="section-title">
        {t("hero.abilities")} <span className="muted small">{t("hero.abilitiesHint")}</span>
      </h2>
      {abilitiesError ? (
        <p className="status error">{t("hero.abilitiesFailed", { error: abilitiesError })}</p>
      ) : abilities === null ? (
        <LoadingEye label={t("hero.abilitiesLoading")} compact />
      ) : abilities.order === null || abilities.abilities.length === 0 ? (
        <p className="status">{t("hero.abilitiesEmpty")}</p>
      ) : (
        <AbilityOrder abilities={abilities.abilities} order={abilities.order} />
      )}

      <h2 className="section-title">
        {t("hero.items")} <span className="muted small">{t("hero.itemsHint")}</span>
      </h2>
      <div className="item-stages">
        {build.stages.map((stage) => (
          <ItemStage key={stage.key} stage={stage} />
        ))}
      </div>

      <h2 className="section-title">
        {t("hero.recent")} <span className="muted small">{t("hero.recentHint", { rank: build.rank })}</span>
      </h2>
      {matchesError ? (
        <p className="status error">{t("hero.matchesFailed", { error: matchesError })}</p>
      ) : matches === null ? (
        <LoadingEye label={t("home.matchesLoading")} compact />
      ) : matches.length === 0 ? (
        <p className="status">{t("hero.matchesEmpty")}</p>
      ) : (
        <ul className="match-list">
          {matches.map((match) => (
            <RecentMatch key={match.match_id} match={match} />
          ))}
        </ul>
      )}
    </section>
  );
}
