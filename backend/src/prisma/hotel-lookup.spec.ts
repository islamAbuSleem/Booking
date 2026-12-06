import { hotelIdOrSlugWhere } from './hotel-lookup.js';

const UUID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

describe('hotelIdOrSlugWhere', () => {
  it('queries by slug only when the value cannot be a uuid', () => {
    const where = hotelIdOrSlugWhere('hotel-nord');

    // The `id` column is uuid: including it here is a Postgres cast error, not a miss.
    expect(where).toEqual({ slug: 'hotel-nord' });
    expect(where).not.toHaveProperty('OR');
  });

  it('keeps both clauses when the value is a uuid', () => {
    expect(hotelIdOrSlugWhere(UUID)).toEqual({
      OR: [{ id: UUID }, { slug: UUID }],
    });
  });

  it('treats a malformed uuid-like value as a slug, never as an id', () => {
    expect(hotelIdOrSlugWhere(`${UUID}x`)).toEqual({ slug: `${UUID}x` });
  });
});
