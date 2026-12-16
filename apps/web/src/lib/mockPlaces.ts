import type { PlaceCategory } from '@campusquest/shared';

/**
 * Local-mode places for the Eats tab.
 *
 * Mirrors `apps/api/prisma/seed.ts` (same slugs, fields and values) and the Prisma
 * `Place` / `PlaceHour` / `PlaceItem` models, so Week 2 can swap this array for
 * `GET /api/places` without touching the components.
 */

/** One opening window. `dayOfWeek` follows JS `Date#getDay()`: 0 = Sunday. */
export interface PlaceHour {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed?: boolean;
  /** True when `closeTime` is on the next calendar day (e.g. 18:00 to 03:30). */
  crossesMidnight: boolean;
}

export interface PlaceItem {
  id: string;
  name: string;
  priceInr: number;
  category: string | null;
  isVeg: boolean;
  isPopular: boolean;
}

export interface Place {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: PlaceCategory;
  zone: string;
  latitude: number;
  longitude: number;
  address: string;
  avgCostForTwo: number;
  isLateNight: boolean;
  hours: PlaceHour[];
  items: PlaceItem[];
}

const everyDay = (openTime: string, closeTime: string, crossesMidnight: boolean, days: number[]) =>
  days.map((dayOfWeek) => ({ dayOfWeek, openTime, closeTime, crossesMidnight }));

export const mockPlaces: Place[] = [
  {
    id: 'mock-place-library',
    slug: 'iiita-central-library-night-room',
    name: 'IIITA Central Library (Night Reading Room)',
    description:
      'Quiet air-conditioned study hall with power outlets open past midnight during exams.',
    category: 'study',
    zone: 'IIITA Campus',
    latitude: 25.4294,
    longitude: 81.7706,
    address: 'Central Library Block, IIIT Allahabad, Devghat, Jhalwa',
    avgCostForTwo: 0,
    isLateNight: true,
    hours: everyDay('08:00', '02:00', true, [1, 2, 3, 4, 5]),
    items: [],
  },
  {
    id: 'mock-place-bh1',
    slug: 'bh1-nescafe-night-canteen',
    name: 'BH-1 Nescafe & Night Canteen',
    description: 'Go-to late-night hostel canteen for hot Maggi, cold coffee, and post-lab snacks.',
    category: 'food',
    zone: 'Boys Hostel Zone',
    latitude: 25.4312,
    longitude: 81.7689,
    address: 'Near Boys Hostel 1, IIIT Allahabad',
    avgCostForTwo: 140,
    isLateNight: true,
    hours: everyDay('18:00', '03:30', true, [0, 1, 2, 3, 4, 5, 6]),
    items: [
      {
        id: 'seed-item-bh1-maggi',
        name: 'Cheese Masala Maggi',
        priceInr: 45,
        category: 'snacks',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-bh1-coffee',
        name: 'Iced Cold Coffee',
        priceInr: 50,
        category: 'beverages',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-bh1-bunmaska',
        name: 'Toasted Bun Maska',
        priceInr: 30,
        category: 'snacks',
        isVeg: true,
        isPopular: false,
      },
    ],
  },
  {
    id: 'mock-place-chai',
    slug: 'jhalwa-chauraha-chai-corner',
    name: 'Jhalwa Chauraha Chai & Samosa Corner',
    description:
      'Classic roadside tea stall outside the main gate for evening chai and hot samosas.',
    category: 'food',
    zone: 'Jhalwa',
    latitude: 25.4328,
    longitude: 81.7731,
    address: 'Jhalwa Chauraha, Prayagraj',
    avgCostForTwo: 60,
    isLateNight: false,
    hours: everyDay('06:30', '22:00', false, [1, 6]),
    items: [
      {
        id: 'seed-item-jhalwa-chai',
        name: 'Adrak Cutting Chai',
        priceInr: 15,
        category: 'beverages',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-jhalwa-samosa',
        name: 'Aloo Samosa (2 pcs)',
        priceInr: 24,
        category: 'snacks',
        isVeg: true,
        isPopular: true,
      },
    ],
  },
  {
    id: 'mock-place-medical',
    slug: 'saraswati-gate-medical-store',
    name: 'Saraswati Gate Medical & Essentials',
    description: 'Late-evening pharmacy and daily essentials shop near the campus gate.',
    category: 'essentials',
    zone: 'Jhalwa',
    latitude: 25.4318,
    longitude: 81.7722,
    address: 'Saraswati Gate Road, Jhalwa',
    avgCostForTwo: 100,
    isLateNight: true,
    hours: everyDay('08:00', '01:00', true, [0, 1, 3, 5]),
    items: [
      {
        id: 'seed-item-med-ors',
        name: 'Electral ORS Pack',
        priceInr: 22,
        category: 'pharmacy',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-med-aid',
        name: 'Bandage & Antiseptic Kit',
        priceInr: 65,
        category: 'pharmacy',
        isVeg: true,
        isPopular: false,
      },
    ],
  },
  {
    id: 'mock-place-muktaangan',
    slug: 'muktaangan-open-air-theatre',
    name: 'Muktaangan Open Air Theatre',
    description:
      'Heart of IIITA cultural nights, Effervescence events, and late-evening jam sessions.',
    category: 'hangout',
    zone: 'IIITA Campus',
    latitude: 25.4299,
    longitude: 81.7701,
    address: 'Central Plaza, IIIT Allahabad',
    avgCostForTwo: 0,
    isLateNight: true,
    hours: everyDay('00:00', '23:59', false, [6]),
    items: [],
  },
  {
    id: 'mock-place-lecture-halls',
    slug: 'admin-lecture-hall-complex',
    name: 'Lecture Hall Complex (CC-1 / CC-2)',
    description: 'Main academic labs, coding contest venues, and daytime classrooms.',
    category: 'campus',
    zone: 'IIITA Campus',
    latitude: 25.4288,
    longitude: 81.7712,
    address: 'Academic Block, IIIT Allahabad',
    avgCostForTwo: 0,
    isLateNight: false,
    hours: everyDay('08:00', '21:00', false, [1]),
    items: [],
  },
  {
    id: 'mock-place-health-centre',
    slug: 'iiita-health-centre',
    name: 'IIITA Health Centre & Ambulance Bay',
    description: '24/7 campus medical clinic and emergency ambulance dispatch point.',
    category: 'essentials',
    zone: 'IIITA Campus',
    latitude: 25.4304,
    longitude: 81.7695,
    address: 'Health Centre Building, IIIT Allahabad',
    avgCostForTwo: 0,
    isLateNight: true,
    hours: everyDay('00:00', '23:59', false, [0]),
    items: [],
  },
];
