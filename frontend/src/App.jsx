import { Link, NavLink, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Heroes from "./pages/Heroes.jsx";
import Builds from "./pages/Builds.jsx";
import Patches from "./pages/Patches.jsx";
import NotFound from "./pages/NotFound.jsx";
import Player from "./pages/Player.jsx";
import Match from "./pages/Match.jsx";
import BuildHero from "./pages/BuildHero.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import { InitialLoadProvider } from "./initialLoad.jsx";

const TABS = [
  { to: "/", label: "Главная" },
  { to: "/heroes", label: "Герои" },
  { to: "/builds", label: "Сборки" },
  { to: "/leaderboard", label: "Лидерборд" },
  { to: "/patches", label: "Патчи" },
];

export default function App() {
  return (
    <InitialLoadProvider>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            DEADLOCK<span className="logo-accent">STAT</span>
          </Link>

          <nav className="tabs">
            {TABS.map((tab) => (
              <NavLink key={tab.to} to={tab.to} end={tab.to === "/"} className="tab">
                {tab.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/heroes" element={<Heroes />} />
          <Route path="/builds" element={<Builds />} />
          <Route path="/builds/:heroSlug" element={<BuildHero />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/patches" element={<Patches />} />
          <Route path="/player/:accountId" element={<Player />} />
          <Route path="/match/:matchId" element={<Match />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </InitialLoadProvider>
  );
}
