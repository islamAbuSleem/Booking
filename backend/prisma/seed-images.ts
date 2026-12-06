import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  HOTEL_IMAGES,
  hotelImagePlan,
  seedImageUrl,
} from './seed-images.data.js';

/**
 * Image-only seed. Replaces the photo set of the ten seeded hotels and touches nothing
 * else — no hotels, rooms, users, bookings, payments or reviews are written.
 *
 * Per hotel, in one transaction: delete hotelImage rows pointing at picsum or at the
 * current image base URL (our own previous set), then upsert the new rows on
 * `(hotelId, url)`. A re-run therefore converges on the data file.
 *
 *   npm run db:seed-images -- --dry-run   # print the plan, write nothing
 *   npm run db:seed-images                # apply
 *
 * Reads DATABASE_URL (pooled Neon connection string) from the environment.
 */

const logger = new Logger('seed-images');
const dryRun = process.argv.includes('--dry-run');

async function main(): Promise<void> {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is required. Use the POOLED Neon connection string.',
    );
  }

  const adapter = new PrismaNeon({ connectionString });
  const prisma = new PrismaClient({ adapter });

  const basePrefix = seedImageUrl('');
  let hotelCount = 0;
  let skipped = 0;
  let deletedRows = 0;
  let writtenRows = 0;

  try {
    for (const slug of Object.keys(HOTEL_IMAGES)) {
      const hotel = await prisma.hotel.findUnique({
        where: { slug },
        select: {
          id: true,
          rooms: {
            select: { id: true, name: true },
            orderBy: { sortOrder: 'asc' },
          },
        },
      });

      if (!hotel) {
        logger.warn(`[seed-images] skip ${slug}: hotel not in this database`);
        skipped += 1;
        continue;
      }

      const plan = hotelImagePlan(slug, hotel.rooms.length);
      const stale = await prisma.hotelImage.findMany({
        where: {
          hotelId: hotel.id,
          OR: [
            { url: { startsWith: 'https://picsum.photos/' } },
            { url: { startsWith: basePrefix } },
          ],
        },
        select: { id: true, url: true },
        orderBy: { sortOrder: 'asc' },
      });

      if (dryRun) {
        logger.log(
          `[seed-images] ${slug}: would delete ${stale.length} row(s), write ${plan.length}`,
        );
        for (const row of stale) logger.log(`[seed-images]   - ${row.url}`);
        for (const image of plan) {
          const room =
            image.roomIndex === undefined
              ? ''
              : ` (room: ${hotel.rooms[image.roomIndex]?.name ?? '?'})`;
          logger.log(`[seed-images]   + ${seedImageUrl(image.file)}${room}`);
        }
        hotelCount += 1;
        continue;
      }

      await prisma.$transaction(async (tx) => {
        if (stale.length > 0) {
          await tx.hotelImage.deleteMany({
            where: { id: { in: stale.map((row) => row.id) } },
          });
        }

        for (const [index, image] of plan.entries()) {
          const roomId =
            image.roomIndex === undefined
              ? null
              : (hotel.rooms[image.roomIndex]?.id ?? null);
          const url = seedImageUrl(image.file);
          const data = {
            hotelId: hotel.id,
            roomId,
            url,
            publicId: `booking/hotels/${image.file.replace(/\.jpg$/, '')}`,
            altText: image.alt,
            aspect: '3:2',
            width: 1600,
            height: 1067,
            sortOrder: index,
            isCover: index === 0,
          };
          await tx.hotelImage.upsert({
            where: { hotelId_url: { hotelId: hotel.id, url } },
            create: data,
            update: data,
          });
        }
      });

      deletedRows += stale.length;
      writtenRows += plan.length;
      hotelCount += 1;
      logger.log(
        `[seed-images] ${slug}: deleted ${stale.length}, wrote ${plan.length}`,
      );
    }

    logger.log(
      `[seed-images] ${dryRun ? 'DRY RUN — nothing written. ' : ''}` +
        `hotels: ${hotelCount}, skipped: ${skipped}, ` +
        `deleted: ${deletedRows}, written: ${writtenRows}`,
    );
    logger.log(`[seed-images] image base: ${basePrefix}`);
  } finally {
    await prisma.$disconnect();
  }
}

await main().catch((error: unknown) => {
  logger.error(
    '[seed-images] failed',
    error instanceof Error ? error.stack : String(error),
  );
  process.exitCode = 1;
});
