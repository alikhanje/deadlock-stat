import { useEffect, useState } from "react";
import { fetchHeroes, fetchHeroStats } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
import { formatPercent, winRateClass } from "../utils/format.js";
import { useInitialLoad } from "../initialLoad.jsx";
import LoadingEye from "../components/LoadingEye.jsx";


const COLUMNS = [
  { key: "winRate", label: "Винрейт", format: formatPercent },
  { key: "pickRate", label: "Пикрейт", format: formatPercent },
  { key: "kda", label: "KDA", format: (v) => v.toFixed(2) },
  { key: "matches", label: "Матчи", format: (v) => v.toLocaleString("ru-RU") },
];


function buildRows(heroes, stats) {

  const totalPicks = stats.reduce((sum, s) => sum + s.matches, 0);
  const totalMatches = totalPicks / 12;


  const statsById = new Map(stats.map((s) => [s.hero_id, s]));

  return heroes
    .filter((hero) => statsById.has(hero.id))
    .map((hero) => {
      const s = statsById.get(hero.id);
      return {
        id: hero.id,
        name: hero.name,
        image: hero.images.icon_image_small_webp ?? hero.images.icon_image_small,
        winRate: (s.wins / s.matches) * 100,
        pickRate: (s.matches / totalMatches) * 100,
        kda: (s.total_kills + s.total_assists) / Math.max(s.total_deaths, 1),
        matches: s.matches,
      };
    });
}


export default function Heroes() {

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("winRate");
  const [sortDesc, setSortDesc] = useState(true);
  useInitialLoad(loading); // если сайт открыли сразу на этой странице — заставка ждёт данные



  useEffect(() => {
    Promise.all([fetchHeroes(), fetchHeroStats()]) // два запроса параллельно
      .then(([heroes, stats]) => setRows(buildRows(heroes, stats)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleSort(key) {
    if (key === sortKey) {
      setSortDesc(!sortDesc);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  }

  if (loading) return <LoadingEye label="Загружаем статистику" />;
  if (error) return <p className="status error">Не удалось загрузить: {error}</p>;


  const visibleRows = rows
    .filter((row) => row.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortDesc ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]));

  return (
    <section>
      <div className="page-head">
        <h1>Герои</h1>
        <p className="muted">Статистика за последние 30 дней · кликни по колонке для сортировки</p>
      </div>


      <input
        className="search"
        type="search"
        placeholder="Поиск героя…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className="table-wrap">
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
              <tr key={row.id}>
                <td className="num muted">{index + 1}</td>
                <td>
                  <div className="hero-cell">
                    <HeroIcon name={row.name} image={row.image} />
                    <span>{row.name}</span>
                  </div>
                </td>
                {COLUMNS.map((col) => (
                  <td
                    key={col.key}
                    className={"num " + (col.key === "winRate" ? winRateClass(row.winRate) : "")}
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
