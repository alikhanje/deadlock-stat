import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DEFAULT_REGION, fetchLeaderboard } from "../api.js";
import LeaderboardTable from "../components/LeaderboardTable.jsx";
import LoadingEye from "../components/LoadingEye.jsx";
import RegionPicker from "../components/RegionPicker.jsx";
import { useInitialLoad } from "../initialLoad.jsx";

const PAGE_SIZE = 100;

export default function Leaderboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const region = searchParams.get("region") || DEFAULT_REGION;

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  useInitialLoad(loading);

  useEffect(() => {
    let ignore = false;
    setUpdating(true);
    setError(null);
    fetchLeaderboard(region, 0, PAGE_SIZE)
      .then((data) => {
        if (ignore) return;
        setRows(data.items);
        setTotal(data.total);
        setRegions(data.regions);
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
  }, [region]);

  const handleRegionChange = useCallback(
    (newRegion) => setSearchParams(newRegion === DEFAULT_REGION ? {} : { region: newRegion }, { replace: true }),
    [setSearchParams],
  );

  function loadMore() {
    setLoadingMore(true);
    fetchLeaderboard(region, rows.length, PAGE_SIZE)
      .then((data) => setRows((current) => [...current, ...data.items]))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingMore(false));
  }

  if (loading) return <LoadingEye label="Загружаем лидерборд" />;
  if (error && rows.length === 0) return <p className="status error">Не удалось загрузить: {error}</p>;

  const regionName = regions.find((item) => item.id === region)?.name ?? region;

  return (
    <section>
      <div className="page-head">
        <h1>Лидерборд</h1>
        <p className="muted">Лучшие игроки региона «{regionName}» по версии Valve</p>
      </div>

      {regions.length > 0 && <RegionPicker regions={regions} region={region} onChange={handleRegionChange} />}
      {error && <p className="status error">Не удалось загрузить: {error}</p>}

      <div className={updating ? "is-updating" : undefined} aria-busy={updating}>
        {rows.length === 0 ? <p className="status">В этом регионе лидерборд пока пуст.</p> : <LeaderboardTable rows={rows} />}
      </div>

      {rows.length < total && (
        <div className="load-more">
          <button type="button" className="button button-ghost" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "Загружаем…" : `Показать ещё (${rows.length} из ${total})`}
          </button>
        </div>
      )}
    </section>
  );
}
