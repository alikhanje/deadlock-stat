import { Link } from "react-router-dom";
import PlayerSearch from "../components/PlayerSearch.jsx";

// Карточки-ссылки на разделы. <Link to="..."> — это «умная» ссылка React Router:
// она меняет адрес и страницу без перезагрузки сайта (в отличие от обычного <a href>).
const SECTIONS = [
  { to: "/heroes", title: "Герои", text: "Винрейт, пикрейт и KDA всех героев за 30 дней" },
  { to: "/builds", title: "Сборки", text: "Популярные сборки и предметы для каждого героя" },
  { to: "/patches", title: "Патчи", text: "Последние обновления и изменения баланса" },
];

export default function Home() {
  return (
    <section>
      <div className="hero-banner">
        <h1>
          Статистика <span className="logo-accent">Deadlock</span>
        </h1>
        <p className="muted">Твои матчи, герои, сборки и патчи — в одном месте.</p>

        <PlayerSearch />
      </div>

      <div className="card-grid">
        {SECTIONS.map((section) => (
          <Link key={section.to} to={section.to} className="card">
            <h2>{section.title}</h2>
            <p className="muted">{section.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
