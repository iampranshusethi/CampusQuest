import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { mockPlaces } from '../../lib/mockPlaces';
import EatsPage from './EatsPage';
import PlaceDetailSheet from './PlaceDetailSheet';

// Tuesday 15 Dec 2026, 11 PM: BH-1 canteen open, Jhalwa chai corner closed.
const tuesdayNight = new Date(2026, 11, 15, 23, 0);

describe('EatsPage', () => {
  const html = renderToStaticMarkup(<EatsPage now={tuesdayNight} />);

  it('renders a card for every mock place', () => {
    for (const place of mockPlaces) {
      expect(html).toContain(place.name.replace(/&/g, '&amp;'));
    }
  });

  it('shows category filters with counts', () => {
    expect(html).toContain('aria-label="Filter places"');
    expect(html).toContain('aria-pressed="true"');
  });

  it('computes Open and Closed badges from the hours', () => {
    expect(html).toContain('Open now');
    expect(html).toContain('Closed');
  });

  it('does not render the sheet until a place is selected', () => {
    expect(html).not.toContain('role="dialog"');
  });
});

describe('PlaceDetailSheet', () => {
  const place = mockPlaces.find((p) => p.slug === 'bh1-nescafe-night-canteen');
  if (!place) throw new Error('BH-1 canteen missing from mock data');
  const html = renderToStaticMarkup(
    <PlaceDetailSheet place={place} isOpen today={2} onClose={() => {}} />,
  );

  it('is an accessible modal dialog labelled by the place name', () => {
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain(`aria-labelledby="place-sheet-title-${place.slug}"`);
  });

  it('shows address, all seven days of hours and the menu with prices', () => {
    expect(html).toContain(place.address);
    expect(html.match(/<dt>/g)).toHaveLength(7);
    expect(html).toContain('Cheese Masala Maggi');
    expect(html).toContain('Rs. 45');
  });

  it('includes the lore and map/game placeholders', () => {
    for (const label of ['Campus Lore', 'Add Lore', 'Add Photo', 'Show on Map', 'Visit in Game']) {
      expect(html).toContain(label);
    }
  });
});
