import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchHeroRanks, fetchHeroes } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import RankFilter from "../components/RankFilter.jsx";
import { formatNumber, formatPercent, winRateClass } from "../utils/format.js";
import { useI18n } from "../i18n.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import { usePageMeta } from "../usePageMeta.js";


const COLUMNS = [
  { key: "win_rate", label: "heroes.winRate", format: formatPercent },
  { key: "pick_rate", label: "heroes.pickRate", format: formatPercent },
  { key: "kda", label: "KDA", format: (v) => v.toFixed(2) },
  { key: "matches", label: "heroes.matches", format: formatNumber },
];

function readNumber(params, key, max) {
  const value = Number(params.get(key));
  return Number.isInteger(value) && value >= 1 && value <= max ? value : null;
}


export default function Heroes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useI18n();
  usePageMeta(t("seo.heroes.title"), t("seo.heroes.description"));
  const tier = readNumber(searchParams, "tier", 11);

  const [rows, setRows] = useState([]);
  const [days, setDays] = useState(30);
  const [ranks, setRanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("win_rate");
  const [sortDesc, setSortDesc] = useState(true);
  useInitialLoad(loading);


  useEffect(() => {
    fetchHeroRanks().then(setRanks).catch(() => setRanks([]));
  }, []);

  useEffect(() => {
    let ignore = false;
    setUpdating(true);
    setError(null);
    fetchHeroes(tier)
      .then((data) => {
        if (ignore) return;
        setRows(data.heroes);
        setDays(data.days);
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => {
        if (ignore) return;
        setLoading(false);
        setUpdating(false);
      });
    return () => {
      ignore = true;
    };
  }, [tier]);

  const handleRankChange = useCallback(
    (newTier) => setSearchParams(newTier ? { tier: newTier } : {}, { replace: true }),
    [setSearchParams],
  );

  function handleSort(key) {
    if (key === sortKey) {
      setSortDesc(!sortDesc);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  }

  if (loading) return <LoadingEye label={t("heroes.loading")} />;
  if (error && rows.length === 0) return <p className="status error">{t("common.loadFailed", { error })}</p>;

  const rankInfo = ranks.find((rank) => rank.tier === tier);
  const rankLabel = tier ? rankInfo?.name ?? t("heroes.rankN", { tier }) : t("heroes.allRanks");


  const visibleRows = rows
    .filter((row) => row.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortDesc ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]));

  return (
    <section>
      <div className="page-head">
        <h1>{t("heroes.title")}</h1>
        <p className="muted">{t("heroes.subtitle", { days, rank: rankLabel })}</p>
      </div>


      {ranks.length > 0 && (
        <RankFilter ranks={ranks} tier={tier} onChange={handleRankChange} />
      )}
      {error && <p className="status error">{t("common.loadFailed", { error })}</p>}

      <input
        className="search"
        type="search"
        aria-label={t("heroes.searchLabel")}
        placeholder={t("heroes.search")}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className={"table-wrap" + (updating ? " is-updating" : "")} aria-busy={updating}>
        <table className="stats-table">
          <thead>
            <tr>
              <th className="num">#</th>
              <th>{t("heroes.hero")}</th>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className="num"
                  aria-sort={col.key === sortKey ? (sortDesc ? "descending" : "ascending") : undefined}
                >
                  <button
                    type="button"
                    className={"sortable" + (col.key === sortKey ? " active" : "")}
                    onClick={() => handleSort(col.key)}
                  >
                    {t(col.label)}
                    {col.key === sortKey && (sortDesc ? " ▼" : " ▲")}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>

            {visibleRows.map((row, index) => (
              <tr key={row.hero_id}>
                <td className="num muted">{index + 1}</td>
                <td>
                  <Link to={`/builds/${row.slug}`} className="hero-cell hero-link">
                    <HeroIcon name={row.name} image={row.image} />
                    <span>{row.name}</span>
                  </Link>
                </td>
                {COLUMNS.map((col) => (
                  <td
                    key={col.key}
                    className={"num " + (col.key === "win_rate" ? winRateClass(row.win_rate) : "")}
                  >
                    {col.format(row[col.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {visibleRows.length === 0 && <p className="status">{t("common.nothingFound")}</p>}
      </div>
    </section>
  );
}
