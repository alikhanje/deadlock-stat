import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchHeroRanks, fetchHeroes } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import RankFilter from "../components/RankFilter.jsx";
import { formatPercent, winRateClass } from "../utils/format.js";
import { useInitialLoad } from "../initialLoad.jsx";
import LoadingEye from "../components/LoadingEye.jsx";


// key — имя поля в ответе бэкенда (/api/heroes)
const COLUMNS = [
  { key: "win_rate", label: "Винрейт", format: formatPercent },
  { key: "pick_rate", label: "Пикрейт", format: formatPercent },
  { key: "kda", label: "KDA", format: (v) => v.toFixed(2) },
  { key: "matches", label: "Матчи", format: (v) => v.toLocaleString("ru-RU") },
];

// Число из адресной строки (?tier=11) или null, если параметра нет или он кривой
function readNumber(params, key, max) {
  const value = Number(params.get(key));
  return Number.isInteger(value) && value >= 1 && value <= max ? value : null;
}


export default function Heroes() {
  // Выбранный ранг живёт в адресе — ссылку /heroes?tier=11 можно скинуть другу
  const [searchParams, setSearchParams] = useSearchParams();
  const tier = readNumber(searchParams, "tier", 11);

  const [rows, setRows] = useState([]);
  const [days, setDays] = useState(30);
  const [ranks, setRanks] = useState([]);
  const [loading, setLoading] = useState(true); // первая загрузка — показываем заставку
  const [updating, setUpdating] = useState(false); // смена ранга — таблица остаётся, но приглушена
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("win_rate");
  const [sortDesc, setSortDesc] = useState(true);
  useInitialLoad(loading); // если сайт открыли сразу на этой странице — заставка ждёт данные


  // Список рангов нужен один раз; если не загрузился — просто не показываем переключатель
  useEffect(() => {
    fetchHeroRanks().then(setRanks).catch(() => setRanks([]));
  }, []);

  // Винрейт, пикрейт и KDA считает бэкенд. Перезапрашиваем при каждой смене ранга.
  // ignore защищает от гонки: если быстро прокликать ранги, старый ответ не перетрёт новый.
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

  if (loading) return <LoadingEye label="Загружаем статистику" />;
  if (error && rows.length === 0) return <p className="status error">Не удалось загрузить: {error}</p>;

  const rankInfo = ranks.find((rank) => rank.tier === tier);
  const rankLabel = tier ? rankInfo?.name ?? `ранг ${tier}` : "все ранги";


  const visibleRows = rows
    .filter((row) => row.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortDesc ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]));

  return (
    <section>
      <div className="page-head">
        <h1>Герои</h1>
        <p className="muted">
          Статистика за последние {days} дней, {rankLabel} · кликни по колонке для сортировки, по герою — откроется его сборка
        </p>
      </div>


      {ranks.length > 0 && (
        <RankFilter ranks={ranks} tier={tier} onChange={handleRankChange} />
      )}
      {error && <p className="status error">Не удалось загрузить: {error}</p>}

      <input
        className="search"
        type="search"
        placeholder="Поиск героя…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className={"table-wrap" + (updating ? " is-updating" : "")} aria-busy={updating}>
        <table className="stats-table">
          <thead>
            <tr>
              <th className="num">#</th>
              <th>Герой</th>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className={"num sortable" + (col.key === sortKey ? " active" : "")}
                  onClick={() => handleSort(col.key)}
                >
                  {col.label}
                  {col.key === sortKey && (sortDesc ? " ▼" : " ▲")}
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
        {visibleRows.length === 0 && <p className="status">Никого не нашли</p>}
      </div>
    </section>
  );
}
