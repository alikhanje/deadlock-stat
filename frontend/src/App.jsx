import { Link, NavLink, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Heroes from "./pages/Heroes.jsx";
import Builds from "./pages/Builds.jsx";
import Patches from "./pages/Patches.jsx";
import NotFound from "./pages/NotFound.jsx";

// Вкладки в шапке. Добавить новую вкладку = добавить строку сюда и <Route> ниже.
const TABS = [
  { to: "/", label: "Главная" },
  { to: "/heroes", label: "Герои" },
  { to: "/builds", label: "Сборки" },
  { to: "/patches", label: "Патчи" },
];

export default function App() {
  return (
    <>
      {/* Шапка рисуется всегда, на любой странице */}
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            DEADLOCK<span className="logo-accent">STAT</span>
          </Link>

          <nav className="tabs">
            {TABS.map((tab) => (
              // NavLink — как Link, но сам добавляет класс "active" текущей вкладке.
              // end — «активна только при точном совпадении», иначе "/" подсвечивалась бы всегда.
              <NavLink key={tab.to} to={tab.to} end={tab.to === "/"} className="tab">
                {tab.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="container">
        {/* Routes выбирает ОДИН Route, чей path совпал с адресом, и рисует его element */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/heroes" element={<Heroes />} />
          <Route path="/builds" element={<Builds />} />
          <Route path="/patches" element={<Patches />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
