const DEADLOCK_API = "https://api.deadlock-api.com";


async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Сервер ответил ${response.status} на запрос ${url}`);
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
