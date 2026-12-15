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
import { LANGUAGES, useI18n } from "./i18n.jsx";
import { FestiveToggle, Garland } from "./festive/festive.jsx";
import Snowfall from "./festive/Snowfall.jsx";

const TABS = [
  { to: "/", label: "nav.home" },
  { to: "/heroes", label: "nav.heroes" },
  { to: "/builds", label: "nav.meta" },
  { to: "/leaderboard", label: "nav.leaderboard" },
  { to: "/patches", label: "nav.patches" },
];

function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t("nav.language")}>
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          className={"lang-option" + (code === lang ? " active" : "")}
          aria-pressed={code === lang}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const { t } = useI18n();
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
                {t(tab.label)}
              </NavLink>
            ))}
          </nav>

          <div className="header-tools">
            <FestiveToggle />
            <LanguageSwitch />
          </div>
        </div>
        <Garland />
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

      <Snowfall />
    </InitialLoadProvider>
  );
}
