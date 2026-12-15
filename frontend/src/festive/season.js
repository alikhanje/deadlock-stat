const DAY_MS = 86400000;

export function getSeason(now = new Date()) {
  const month = now.getMonth();
  const day = now.getDate();
  if (month === 11) {
    const newYear = new Date(now.getFullYear() + 1, 0, 1);
    const today = new Date(now.getFullYear(), month, day);
    return { active: true, daysLeft: Math.round((newYear - today) / DAY_MS) };
  }
  return { active: month === 0 && day <= 14, daysLeft: 0 };
}
