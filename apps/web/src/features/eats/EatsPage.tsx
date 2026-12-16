import { useCallback, useEffect, useRef, useState } from 'react';
import maggi from '../../../../../assets/sprites/maggi-bowl.png';
import CampusBanner from '../../components/CampusBanner';
import { mockPlaces, type Place } from '../../lib/mockPlaces';
import PlaceCard from './PlaceCard';
import PlaceDetailSheet from './PlaceDetailSheet';
import { CATEGORY_LABELS, isOpenAt } from './placeUtils';

type Filter = 'all' | Place['category'];

interface EatsPageProps {
  /** Places to list. Defaults to local mock data; Week 2 passes `GET /api/places` results. */
  places?: Place[];
  /** Clock used for Open/Closed badges. Injectable for tests. */
  now?: Date;
}

const FILTERS: Filter[] = ['all', 'food', 'essentials', 'study', 'hangout', 'campus'];

export default function EatsPage({ places = mockPlaces, now: fixedNow }: EatsPageProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<Place | null>(null);
  const [now, setNow] = useState(() => fixedNow ?? new Date());
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // Refresh Open/Closed badges every minute unless a fixed clock was passed in.
  useEffect(() => {
    if (fixedNow) return;
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, [fixedNow]);

  const openSheet = useCallback((place: Place, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setSelected(place);
  }, []);

  const closeSheet = useCallback(() => {
    setSelected(null);
    // Return focus to the card that opened the sheet.
    triggerRef.current?.focus();
  }, []);

  const visible = filter === 'all' ? places : places.filter((place) => place.category === filter);
  const countFor = (f: Filter) =>
    f === 'all' ? places.length : places.filter((p) => p.category === f).length;

  return (
    <section>
      <CampusBanner icon={maggi} title="Campus & Jhalwa Eats">
        Food spots, late-night canteens and everyday essentials around IIITA and Jhalwa.
      </CampusBanner>

      <div role="group" aria-label="Filter places" className="mb-5 flex flex-wrap gap-2">
        {FILTERS.filter((f) => countFor(f) > 0).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            className="filter-chip"
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : CATEGORY_LABELS[f]}{' '}
            <span className="filter-chip-count">{countFor(f)}</span>
          </button>
        ))}
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Places">
        {visible.map((place) => (
          <PlaceCard
            key={place.id}
            place={place}
            isOpen={isOpenAt(place.hours, now)}
            onSelect={openSheet}
          />
        ))}
      </ul>

      {selected && (
        <PlaceDetailSheet
          place={selected}
          isOpen={isOpenAt(selected.hours, now)}
          today={now.getDay()}
          onClose={closeSheet}
        />
      )}
    </section>
  );
}
