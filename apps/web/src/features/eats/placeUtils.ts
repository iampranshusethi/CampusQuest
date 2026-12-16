import type { Place, PlaceHour } from '../../lib/mockPlaces';

export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** "18:30" -> [18, 30]. Times are validated as HH:MM by the shared place schema. */
const parseTime = (time: string): [number, number] => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return [h, m];
};

const toMinutes = (time: string) => {
  const [h, m] = parseTime(time);
  return h * 60 + m;
};

/** True if the place is open at `now`, including windows that run past midnight. */
export function isOpenAt(hours: PlaceHour[], now: Date): boolean {
  const day = now.getDay();
  const yesterday = (day + 6) % 7;
  const minutes = now.getHours() * 60 + now.getMinutes();

  return hours.some((h) => {
    if (h.isClosed) return false;
    const open = toMinutes(h.openTime);
    const close = toMinutes(h.closeTime);

    if (h.dayOfWeek === day) {
      // 23:59 means "until the end of the day".
      return h.crossesMidnight
        ? minutes >= open
        : minutes >= open && (minutes < close || close === 1439);
    }
    // Tail end of last night's window, e.g. 18:00 to 03:30.
    return h.dayOfWeek === yesterday && h.crossesMidnight && minutes < close;
  });
}

/** "18:00" -> "6 PM", "03:30" -> "3:30 AM", "23:59" -> "midnight". */
export function formatTime(time: string): string {
  if (time === '23:59') return 'midnight';
  const [h, m] = parseTime(time);
  const suffix = h < 12 ? 'AM' : 'PM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** One row per weekday, Monday first, with "Closed" for days that have no window. */
export function weeklySchedule(
  hours: PlaceHour[],
): { day: string; dayOfWeek: number; label: string }[] {
  return [1, 2, 3, 4, 5, 6, 0].map((dayOfWeek) => {
    const h = hours.find((entry) => entry.dayOfWeek === dayOfWeek && !entry.isClosed);
    let label = 'Closed';
    if (h) {
      label =
        h.openTime === '00:00' && h.closeTime === '23:59'
          ? 'Open all day'
          : `${formatTime(h.openTime)} - ${formatTime(h.closeTime)}`;
    }
    return { day: DAY_NAMES[dayOfWeek] ?? '', dayOfWeek, label };
  });
}

/** "Rs. 15 - Rs. 24" from the menu, falling back to cost for two, or "Free entry". */
export function priceRange(place: Pick<Place, 'items' | 'avgCostForTwo'>): string {
  const prices = place.items.map((item) => item.priceInr);
  if (prices.length > 0) {
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? `Rs. ${min}` : `Rs. ${min} - Rs. ${max}`;
  }
  return place.avgCostForTwo > 0 ? `~Rs. ${place.avgCostForTwo} for two` : 'Free entry';
}

export const CATEGORY_LABELS: Record<Place['category'], string> = {
  food: 'Food',
  study: 'Study',
  essentials: 'Essentials',
  hangout: 'Hangout',
  campus: 'Campus',
};
