const DEADLOCK_API = "https://api.deadlock-api.com";


async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new Error(detail ?? `Сервер ответил ${response.status} на запрос ${url}`);
  }
  return response.json();
}


export async function fetchHeroes() {
  const heroes = await getJson(`${DEADLOCK_API}/v1/assets/heroes?only_active=true`);
  return heroes.filter((hero) => hero.player_selectable && !hero.disabled && !hero.in_development);
}


export function fetchHeroStats() {
  return getJson(`${DEADLOCK_API}/v1/analytics/hero-stats`);
}


export function searchPlayers(query) {
  return getJson(`/api/players/search?q=${encodeURIComponent(query)}`);
}

export function fetchPlayer(accountId) {
  return getJson(`/api/players/${accountId}`);
}

export function fetchMatch(matchId) {
  return getJson(`/api/matches/${matchId}`);
}

export function fetchMeta() {
  return getJson("/api/builds/meta");
}

export function fetchHeroBuild(slug) {
  return getJson(`/api/builds/heroes/${slug}`);
}

export function fetchHeroBuildMatches(slug) {
  return getJson(`/api/builds/heroes/${slug}/matches`);
}

export function fetchPatches() {
  return getJson("/api/patches");
}

export function fetchPlayerMatches(accountId, offset = 0, limit = 20) {
  return getJson(`/api/players/${accountId}/matches?offset=${offset}&limit=${limit}`);
}
