import { useEffect, useRef } from 'react';
import RetroButton from '../../components/RetroButton';
import type { Place } from '../../lib/mockPlaces';
import { CATEGORY_LABELS, priceRange, weeklySchedule } from './placeUtils';

interface PlaceDetailSheetProps {
  place: Place;
  isOpen: boolean;
  today: number;
  onClose: () => void;
}

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

export default function PlaceDetailSheet({ place, isOpen, today, onClose }: PlaceDetailSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `place-sheet-title-${place.slug}`;

  useEffect(() => {
    closeRef.current?.focus();

    // Keep the page behind the sheet from scrolling while it is open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      // Keep Tab focus inside the sheet.
      if (event.key === 'Tab' && sheetRef.current) {
        const focusable = sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const schedule = weeklySchedule(place.hours);

  return (
    <div className="place-sheet-layer">
      <div className="place-sheet-backdrop" aria-hidden="true" onClick={onClose} />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="place-sheet"
      >
        <header className="place-sheet-header">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="badge">{CATEGORY_LABELS[place.category]}</span>
              <span className={`badge ${isOpen ? 'text-open-green' : 'text-closed-red'}`}>
                {isOpen ? 'Open now' : 'Closed'}
              </span>
            </div>
            <h2 id={titleId} className="place-sheet-title">
              {place.name}
            </h2>
            <p className="mt-2 text-muted">{place.description}</p>
          </div>
          <RetroButton
            ref={closeRef}
            aria-label="Close details"
            className="shrink-0"
            onClick={onClose}
          >
            X
          </RetroButton>
        </header>

        <div className="place-sheet-body">
          <section aria-labelledby={`${titleId}-where`}>
            <h3 id={`${titleId}-where`} className="place-sheet-heading">
              Where
            </h3>
            <p className="font-semibold">{place.address}</p>
            <p className="text-sm text-muted">
              {place.zone} · {priceRange(place)}
            </p>
          </section>

          <section aria-labelledby={`${titleId}-hours`}>
            <h3 id={`${titleId}-hours`} className="place-sheet-heading">
              Hours
            </h3>
            <dl className="place-hours">
              {schedule.map(({ day, dayOfWeek, label }) => (
                <div key={day} className={dayOfWeek === today ? 'is-today' : undefined}>
                  <dt>{day}</dt>
                  <dd className={label === 'Closed' ? 'text-muted' : undefined}>{label}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby={`${titleId}-menu`}>
            <h3 id={`${titleId}-menu`} className="place-sheet-heading">
              Menu
            </h3>
            {place.items.length > 0 ? (
              <ul className="place-menu">
                {place.items.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.name}
                      {item.isPopular && (
                        <span className="ml-2 text-sm font-semibold text-gold-xp">Popular</span>
                      )}
                    </span>
                    <span className="font-semibold">Rs. {item.priceInr}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">
                No menu here, it is a place to visit rather than order from.
              </p>
            )}
          </section>

          <section aria-labelledby={`${titleId}-lore`}>
            <h3 id={`${titleId}-lore`} className="place-sheet-heading">
              Campus Lore
            </h3>
            <p className="text-muted">
              No stories yet. Be the first to share what happens here after dark.
            </p>
            <div className="mt-2 flex flex-wrap">
              <RetroButton disabled title="Coming in Week 2">
                Add Lore
              </RetroButton>
              <RetroButton disabled title="Coming in Week 2">
                Add Photo
              </RetroButton>
            </div>
          </section>
        </div>

        <footer className="place-sheet-footer">
          <RetroButton variant="primary" disabled title="Map links arrive with the Map tab">
            Show on Map
          </RetroButton>
          <RetroButton disabled title="Game hooks arrive with the Phaser explorer">
            Visit in Game
          </RetroButton>
        </footer>
      </div>
    </div>
  );
}
