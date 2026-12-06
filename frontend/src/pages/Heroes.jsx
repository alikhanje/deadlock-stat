import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchHeroes } from "../api.js";
import HeroIcon from "../components/HeroIcon.jsx";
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


export default function Heroes() {

  const [rows, setRows] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("win_rate");
  const [sortDesc, setSortDesc] = useState(true);
  useInitialLoad(loading); // если сайт открыли сразу на этой странице — заставка ждёт данные


  // Винрейт, пикрейт и KDA теперь считает бэкенд — фронтенду остаётся только показать таблицу
  useEffect(() => {
    fetchHeroes()
      .then((data) => {
        setRows(data.heroes);
        setDays(data.days);
      })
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
        <p className="muted">
          Статистика за последние {days} дней, все ранги · кликни по колонке для сортировки, по герою — откроется его сборка
        </p>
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
