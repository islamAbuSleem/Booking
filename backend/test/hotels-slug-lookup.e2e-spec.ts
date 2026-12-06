import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { z } from 'zod';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';
import type { Prisma } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

/**
 * `GET /api/hotels/:id` over real HTTP, with the REAL `PrismaHotelsRepository` and only
 * the database replaced.
 *
 * The repository accepts a uuid or a slug, but `hotels.id` is a uuid column: a slug sent
 * in the `{ id }` clause is a Postgres cast error (22P02), which surfaces as a 500. The
 * fake below emulates exactly that strictness, so the slug cases fail if the id clause
 * ever comes back.
 */
const HOTEL_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const HOTEL_SLUG = 'hotel-nord';

const HOTEL_ROW = {
  id: HOTEL_ID,
  slug: HOTEL_SLUG,
  name: 'Hotel Nord',
  description: 'A quiet hotel by the harbour.',
  addressLine: '1 Nordgate',
  city: 'Oslo',
  country: 'Norway',
  lat: 59.9139,
  lng: 10.7522,
  starRating: 4,
  status: 'PUBLISHED',
  checkInTime: '15:00',
  checkOutTime: '11:00',
  amenities: [{ amenityId: 'wifi' }],
  images: [],
  rooms: [],
  host: {
    id: 'b2c3d4e5-0000-4000-8000-000000000001',
    name: 'Nord Host',
  },
};

function makePrisma() {
  const searches: Prisma.HotelWhereInput[] = [];

  const prisma = {
    $connect: () => Promise.resolve(),
    $queryRaw: () => Promise.resolve([{ ok: 1 }]),
    hotel: {
      findFirst: async ({ where }: { where: Prisma.HotelWhereInput }) => {
        searches.push(where);

        const clauses = Array.isArray(where.OR)
          ? where.OR
          : where.OR
            ? [where.OR]
            : [];
        const idValue = clauses.find(
          (clause) => typeof clause.id === 'string',
        )?.id;

        if (typeof idValue === 'string') {
          // `hotels.id` is uuid, so Postgres rejects anything else with 22P02.
          if (!z.uuid().safeParse(idValue).success) {
            throw new Error(`invalid input syntax for type uuid: "${idValue}"`);
          }
          if (idValue === HOTEL_ROW.id) return HOTEL_ROW;
        }
        if (where.slug === HOTEL_ROW.slug) return HOTEL_ROW;
        return null;
      },
    },
    review: {
      aggregate: () =>
        Promise.resolve({ _avg: { rating: 4.5 }, _count: { _all: 2 } }),
    },
  };

  return { prisma, searches };
}

describe('GET /api/hotels/:id (uuid/slug lookup)', () => {
  let app: INestApplication;
  let searches: Prisma.HotelWhereInput[];

  beforeAll(async () => {
    const fake = makePrisma();
    searches = fake.searches;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(fake.prisma)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => {
    searches.length = 0;
  });

  afterAll(async () => {
    await app.close();
  });

  it('resolves a slug with 200', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/hotels/${HOTEL_SLUG}`)
      .expect(200);

    expect(response.body.data).toMatchObject({
      id: HOTEL_ID,
      slug: HOTEL_SLUG,
      currency: 'USD',
    });
    // No id clause: a uuid column must never be asked a slug question.
    expect(searches.at(-1)).toEqual({ slug: HOTEL_SLUG });
  });

  it('resolves a uuid with 200', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/hotels/${HOTEL_ID}`)
      .expect(200);

    expect(response.body.data).toMatchObject({ id: HOTEL_ID, slug: HOTEL_SLUG });
    expect(searches.at(-1)).toEqual({
      OR: [{ id: HOTEL_ID }, { slug: HOTEL_ID }],
    });
  });

  it('404s an unknown slug with HOTEL_NOT_FOUND, not 500', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/hotels/no-such-hotel')
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: 'HOTEL_NOT_FOUND', message: 'Hotel not found' },
    });
  });
});
