import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';

/**
 * The `where` clause for a hotel lookup that accepts either a uuid or a slug.
 *
 * `hotels.id` is a `uuid` column, so Postgres casts the parameter: a slug inside an
 * `{ id }` filter is a `22P02` error (which the API renders as a 500), not an empty
 * result. The id clause is therefore only included when the value can actually be a
 * uuid; anything else is a slug-only lookup.
 */
export function hotelIdOrSlugWhere(idOrSlug: string): Prisma.HotelWhereInput {
  return z.uuid().safeParse(idOrSlug).success
    ? { OR: [{ id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };
}
