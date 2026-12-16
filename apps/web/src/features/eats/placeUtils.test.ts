import { describe, expect, it } from 'vitest';
import { mockPlaces } from '../../lib/mockPlaces';
import { formatTime, isOpenAt, priceRange, weeklySchedule } from './placeUtils';

// Local-time dates: 15 Dec 2026 is a Tuesday (day 2).
const at = (day: number, time: string) => {
  const [h, m] = time.split(':').map(Number);
  return new Date(2026, 11, 13 + day, h, m);
};
const place = (slug: string) => {
  const found = mockPlaces.find((p) => p.slug === slug);
  if (!found) throw new Error(`missing ${slug}`);
  return found;
};

describe('isOpenAt', () => {
  const canteen = place('bh1-nescafe-night-canteen'); // 18:00 - 03:30 every day
  const chai = place('jhalwa-chauraha-chai-corner'); // 06:30 - 22:00 Mon & Sat

  it('is open inside a same-day window and closed outside it', () => {
    expect(isOpenAt(chai.hours, at(1, '07:00'))).toBe(true);
    expect(isOpenAt(chai.hours, at(1, '22:00'))).toBe(false);
    expect(isOpenAt(chai.hours, at(1, '06:29'))).toBe(false);
  });

  it('is closed on days with no window', () => {
    expect(isOpenAt(chai.hours, at(2, '12:00'))).toBe(false);
  });

  it('handles windows that cross midnight', () => {
    expect(isOpenAt(canteen.hours, at(2, '23:00'))).toBe(true);
    expect(isOpenAt(canteen.hours, at(3, '02:00'))).toBe(true); // tail of Tuesday night
    expect(isOpenAt(canteen.hours, at(3, '04:00'))).toBe(false);
    expect(isOpenAt(canteen.hours, at(3, '17:59'))).toBe(false);
  });

  it('only carries over yesterday when yesterday had a window', () => {
    const library = place('iiita-central-library-night-room'); // 08:00 - 02:00 Mon-Fri
    expect(isOpenAt(library.hours, at(6, '01:00'))).toBe(true); // Friday night into Saturday
    expect(isOpenAt(library.hours, at(0, '01:00'))).toBe(false); // no Saturday window
  });

  it('treats 23:59 as open until the end of the day', () => {
    const health = place('iiita-health-centre');
    expect(isOpenAt(health.hours, at(0, '23:59'))).toBe(true);
  });

  it('ignores windows marked as closed', () => {
    expect(
      isOpenAt(
        [
          {
            dayOfWeek: 1,
            openTime: '09:00',
            closeTime: '17:00',
            crossesMidnight: false,
            isClosed: true,
          },
        ],
        at(1, '10:00'),
      ),
    ).toBe(false);
  });
});

describe('formatting', () => {
  it('formats 24-hour times for display', () => {
    expect(formatTime('18:00')).toBe('6 PM');
    expect(formatTime('03:30')).toBe('3:30 AM');
    expect(formatTime('00:00')).toBe('12 AM');
    expect(formatTime('12:00')).toBe('12 PM');
    expect(formatTime('23:59')).toBe('midnight');
  });

  it('lists every weekday Monday first', () => {
    const rows = weeklySchedule(place('jhalwa-chauraha-chai-corner').hours);
    expect(rows.map((r) => r.day)).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ]);
    expect(rows[0]?.label).toBe('6:30 AM - 10 PM');
    expect(rows[1]?.label).toBe('Closed');
  });

  it('shows a price range from the menu, or a fallback', () => {
    expect(priceRange(place('jhalwa-chauraha-chai-corner'))).toBe('Rs. 15 - Rs. 24');
    expect(priceRange({ items: [], avgCostForTwo: 140 })).toBe('~Rs. 140 for two');
    expect(priceRange(place('iiita-health-centre'))).toBe('Free entry');
  });
});

describe('mock data', () => {
  it('mirrors the seven seeded places with unique slugs', () => {
    expect(mockPlaces).toHaveLength(7);
    expect(new Set(mockPlaces.map((p) => p.slug)).size).toBe(7);
  });
});
