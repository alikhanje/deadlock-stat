export function winRateClass(winRate) {
  if (winRate >= 52) return "good";
  if (winRate <= 48) return "bad";
  return "";
}

export function formatPercent(value) {
  return value.toFixed(1) + "%";
}

export function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}


export function formatCompact(value) {
  return new Intl.NumberFormat("ru-RU", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

// 8800 → «8.8K», 806 → «806» — коротко для тесных мест
export function formatShortNumber(value) {
  return value >= 1000 ? (value / 1000).toFixed(1) + "K" : String(value);
}

export function formatSouls(value) {
  return value >= 1000 ? (value / 1000).toFixed(1) + "k" : String(value);
}

export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}


export function daysAgo(isoDate) {
  const days = Math.floor((Date.now() - Date.parse(isoDate)) / 86400000);
  if (days <= 0) return "сегодня";
  if (days === 1) return "вчера";
  return `${days} дн. назад`;
}

export function formatChange(value) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return sign + Math.abs(value).toFixed(1) + "%";
}

export function timeAgo(unixSeconds) {
  const diff = Date.now() / 1000 - unixSeconds;
  if (diff < 3600) return `${Math.max(1, Math.floor(diff / 60))} мин назад`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ч назад`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} дн назад`;
  return new Date(unixSeconds * 1000).toLocaleDateString("ru-RU");
}
