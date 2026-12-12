import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { searchPlayers } from "../api.js";
import { useI18n } from "../i18n.jsx";

export default function PlayerSearch() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;

    setLoading(true);
    setError(null);
    try {
      const found = await searchPlayers(text);
      if (found.length === 1 && /^\d+$|steamcommunity/.test(text)) {
        navigate(`/player/${found[0].account_id}`);
        return;
      }
      setResults(found);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="player-search">
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          className="search search-wide"
          type="search"
          aria-label={t("search.label")}
          placeholder={t("search.placeholder")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="button" type="submit" disabled={loading}>
          {loading ? t("search.searching") : t("search.submit")}
        </button>
      </form>

      {error && <p className="status error">{error}</p>}

      {results && results.length === 0 && <p className="status">{t("search.empty")}</p>}

      {results && results.length > 0 && (
        <ul className="search-results">
          {results.map((player) => (
            <li key={player.account_id}>
              <Link to={`/player/${player.account_id}`} className="search-result">
                {player.avatar ? (
                  <img className="avatar avatar-sm" src={player.avatar} alt="" />
                ) : (
                  <span className="avatar avatar-sm avatar-empty" />
                )}
                <span className="search-result-name">{player.name ?? t("player.fallback", { id: player.account_id })}</span>
                {player.matches_30d != null && (
                  <span className="muted">{t("search.matches30", { n: player.matches_30d })}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
