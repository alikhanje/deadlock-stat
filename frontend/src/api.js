import { getLang, translate } from "./i18n.jsx";

const ERROR_KEYS = { 404: "error.notFound", 502: "error.badGateway", 503: "error.unavailable" };

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    // Бэкенд пишет подробности ошибок по-русски — на английском показываем общий текст по коду ответа
    const detail = getLang() === "ru" && typeof body?.detail === "string" ? body.detail : null;
    throw new Error(detail ?? translate(ERROR_KEYS[response.status] ?? "error.status", { status: response.status }));
  }
  return response.json();
}



export function fetchHeroes(tier = null) {
  return getJson(tier ? `/api/heroes?tier=${tier}` : "/api/heroes");
}

export function fetchSummary() {
  return getJson("/api/heroes/summary");
}

export const DEFAULT_REGION = "Europe";

export function fetchLeaderboard(region = DEFAULT_REGION, offset = 0, limit = 100) {
  const params = new URLSearchParams({ region, offset, limit });
  return getJson(`/api/leaderboard?${params}`);
}

export function fetchHeroRanks() {
  return getJson("/api/heroes/ranks");
}

export function fetchRisingHeroes() {
  return getJson("/api/heroes/rising");
}

export function fetchRecentBuilds(limit = 5) {
  return getJson(`/api/builds/recent?limit=${limit}`);
}

export function fetchPopularBuilds(limit = 5) {
  return getJson(`/api/builds/popular?limit=${limit}`);
}

export function fetchLatestPatch() {
  return getJson("/api/patches/latest");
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

export function fetchHeroPopularBuild(slug) {
  return getJson(`/api/builds/heroes/${slug}/final`);
}

export function fetchHeroCommunityBuilds(slug) {
  return getJson(`/api/builds/heroes/${slug}/community`);
}

export function fetchHeroAbilityOrder(slug) {
  return getJson(`/api/builds/heroes/${slug}/abilities`);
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
