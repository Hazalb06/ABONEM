/** Vercel Hobby: ifade günde en fazla bir kez çalışmalı. */
export function cronRunsAtMostOnceADay(schedule: string): boolean {
  const parts = schedule.trim().split(/\s+/);
  if (parts.length !== 5) {
    return false;
  }

  const minute = parts[0];
  const hour = parts[1];
  if (!minute || !hour) {
    return false;
  }

  return isSingleCronNumber(minute, 0, 59) && isSingleCronNumber(hour, 0, 23);
}

function isSingleCronNumber(value: string, min: number, max: number): boolean {
  if (!/^\d+$/.test(value)) {
    return false;
  }
  const parsed = Number(value);
  return parsed >= min && parsed <= max;
}
