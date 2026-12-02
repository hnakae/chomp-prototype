// Opening-hours logic. Pure functions so they can be unit-checked without a device.

export type DayHours = { day: number; open_min: number; close_min: number };

export type OpenTone = 'open' | 'soon' | 'closed';
export type OpenStatus = { isOpen: boolean; tone: OpenTone; label: string };

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 690 -> "11:30 AM", 1320 -> "10 PM", 1500 -> "1 AM" (past midnight wraps). */
export function formatMinutes(total: number) {
  const m = ((total % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const suffix = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return min === 0 ? `${h12} ${suffix}` : `${h12}:${String(min).padStart(2, '0')} ${suffix}`;
}

export function formatSpan(h: DayHours) {
  return `${formatMinutes(h.open_min)} – ${formatMinutes(h.close_min)}`;
}

/** Is the place open at `now`, and what should the status line say? */
export function openStatus(hours: DayHours[], now: Date = new Date()): OpenStatus {
  if (hours.length === 0) return { isOpen: false, tone: 'closed', label: 'Hours unavailable' };

  const day = now.getDay();
  const minute = now.getHours() * 60 + now.getMinutes();
  const byDay = new Map(hours.map((h) => [h.day, h]));

  // Which opening (today's, or last night's running past midnight) covers right now?
  let closesIn: number | null = null;
  let closeAt = 0;
  const today = byDay.get(day);
  if (today && minute >= today.open_min && minute < today.close_min) {
    closesIn = today.close_min - minute;
    closeAt = today.close_min;
  } else {
    const yesterday = byDay.get((day + 6) % 7);
    if (yesterday && yesterday.close_min > 1440 && minute + 1440 < yesterday.close_min) {
      closesIn = yesterday.close_min - (minute + 1440);
      closeAt = yesterday.close_min;
    }
  }

  if (closesIn !== null) {
    return closesIn <= 60
      ? { isOpen: true, tone: 'soon', label: `Closes soon · ${formatMinutes(closeAt)}` }
      : { isOpen: true, tone: 'open', label: `Open · until ${formatMinutes(closeAt)}` };
  }

  // Closed: find the next opening.
  if (today && minute < today.open_min) {
    return { isOpen: false, tone: 'closed', label: `Closed · opens ${formatMinutes(today.open_min)}` };
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = byDay.get((day + ahead) % 7);
    if (!next) continue;
    const when = ahead === 1 ? 'tomorrow' : SHORT_DAYS[(day + ahead) % 7];
    return { isOpen: false, tone: 'closed', label: `Closed · opens ${when} ${formatMinutes(next.open_min)}` };
  }
  return { isOpen: false, tone: 'closed', label: 'Closed' };
}

/** "11 AM – 10 PM" for today, or "Closed today". */
export function todaysHours(hours: DayHours[], now: Date = new Date()) {
  const today = hours.find((h) => h.day === now.getDay());
  return today ? formatSpan(today) : 'Closed today';
}

/** Monday-first week for the hours table. */
export function weekRows(hours: DayHours[], now: Date = new Date()) {
  const byDay = new Map(hours.map((h) => [h.day, h]));
  return [1, 2, 3, 4, 5, 6, 0].map((day) => {
    const h = byDay.get(day);
    return { day, name: DAY_NAMES[day], hours: h ? formatSpan(h) : 'Closed', isToday: day === now.getDay() };
  });
}

/** Open past 10 PM today (for the "Late Night" feed filter). */
export function openLate(hours: DayHours[], now: Date = new Date()) {
  const today = hours.find((h) => h.day === now.getDay());
  return !!today && today.close_min > 22 * 60;
}
