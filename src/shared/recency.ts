const RECENT_MONTHS = 6;

/** Calendar date (YYYY-MM-DD) in the owner's home time zone. */
export function todayInRome(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(now);
}

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Same day of the month, or the last day when the target month is shorter. */
function monthsBefore(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  const result = new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay)));
  return result.toISOString().slice(0, 10);
}

/** True when the latest visit is less than six calendar months old. */
export function isRecent(visitDates: string[], today: string): boolean {
  const cutoff = monthsBefore(today, RECENT_MONTHS);
  return visitDates.some((date) => date > cutoff);
}
