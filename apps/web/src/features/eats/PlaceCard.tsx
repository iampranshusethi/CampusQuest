import type { Place } from '../../lib/mockPlaces';
import { CATEGORY_LABELS, priceRange } from './placeUtils';

interface PlaceCardProps {
  place: Place;
  isOpen: boolean;
  onSelect: (place: Place, trigger: HTMLButtonElement) => void;
}

export default function PlaceCard({ place, isOpen, onSelect }: PlaceCardProps) {
  return (
    <li>
      <button
        type="button"
        className="place-card retro-card"
        aria-haspopup="dialog"
        onClick={(event) => onSelect(place, event.currentTarget)}
      >
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="badge">{CATEGORY_LABELS[place.category]}</span>
          <span className={`badge ${isOpen ? 'text-open-green' : 'text-closed-red'}`}>
            {isOpen ? 'Open now' : 'Closed'}
          </span>
        </span>

        <span className="place-card-name">{place.name}</span>
        <span className="text-sm text-muted">{place.zone}</span>

        <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-3">
          <span className="font-semibold">{priceRange(place)}</span>
          {place.isLateNight && (
            <span className="text-sm font-semibold text-gold-xp">Late night</span>
          )}
        </span>
      </button>
    </li>
  );
}
