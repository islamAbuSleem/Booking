/**
 * Real photography for the ten published hotels.
 *
 * Files live in `frontend/public/images/hotels/` and are served from
 * `SEED_IMAGE_BASE_URL` (default: the deployed frontend). Photographer and licence
 * details are in `frontend/public/images/hotels/CREDITS.md`.
 *
 * All photos are 3:2, 1600x1067, progressive JPEG. Alt text describes the photograph
 * itself — these are city and interior scenes, not portraits of the hotels.
 */

export interface SeedImageFile {
  file: string;
  alt: string;
}

/** One image row to persist; `roomIndex` attaches it to a room in the same hotel. */
export interface HotelImagePlan extends SeedImageFile {
  roomIndex?: number;
}

const DEFAULT_IMAGE_BASE_URL =
  'https://booking.islamabusleem.workers.dev/images/hotels/';

/** Override to point at a local static server or a CDN. */
export function imageBaseUrl(): string {
  return process.env['SEED_IMAGE_BASE_URL'] ?? DEFAULT_IMAGE_BASE_URL;
}

export function seedImageUrl(file: string): string {
  return `${imageBaseUrl().replace(/\/+$/, '')}/${file}`;
}

/** Exactly three hotel-level photos per slug, in gallery order (first is the cover). */
export const HOTEL_IMAGES: Record<string, SeedImageFile[]> = {
  'hotel-nord': [
    {
      file: 'hotel-nord-1.jpg',
      alt: "Colorful 17th-century townhouses line Copenhagen's Nyhavn canal, with wooden sailing boats moored along the quay under an overcast sky.",
    },
    {
      file: 'hotel-nord-2.jpg',
      alt: 'Nyhavn at dusk, its orange, blue and yellow facades glowing above restaurant terraces and moored wooden boats reflected in the dark canal.',
    },
    {
      file: 'hotel-nord-3.jpg',
      alt: 'A wood-panelled bedroom with a white bed, plaid throw and a sliding glass door opening onto a deck backed by bare winter trees.',
    },
  ],
  'palacio-belmonte': [
    {
      file: 'palacio-belmonte-1.jpg',
      alt: 'The red and yellow towers and clock turret of Pena Palace rise above wooded hills in Sintra, Portugal, under a clear blue sky.',
    },
    {
      file: 'palacio-belmonte-2.jpg',
      alt: 'Terracotta rooftops spread across Lisbon toward the Tagus estuary beneath a bright blue sky filled with white clouds.',
    },
    {
      file: 'palacio-belmonte-3.jpg',
      alt: 'A Lisbon tram marked Carreira 28 climbs a narrow street between weathered facades and overhead tram wires on a grey day.',
    },
  ],
  'pousada-da-serra': [
    {
      file: 'pousada-da-serra-1.jpg',
      alt: 'Terraced vineyards stripe a steep Douro Valley hillside below a white quinta marked Vila Velha, under a cloudless blue sky.',
    },
    {
      file: 'pousada-da-serra-2.jpg',
      alt: "The Douro River winds between terraced vineyard slopes and wooded hills in Portugal's wine country on a clear day.",
    },
    {
      file: 'pousada-da-serra-3.jpg',
      alt: "The steel arch of Porto's Dom Luís I Bridge spans the Douro River, with the city's red-roofed Ribeira district behind it.",
    },
  ],
  'casa-lopez': [
    {
      file: 'casa-lopez-1.jpg',
      alt: "Mexico City's gilded Angel of Independence statue stands on its column between the BBVA tower and the St. Regis, framed by out-of-focus orange flowers.",
    },
    {
      file: 'casa-lopez-2.jpg',
      alt: 'The mosaic-covered facade of the Central Library at UNAM in Mexico City, showing Aztec-inspired murals across a tall stone building.',
    },
    {
      file: 'casa-lopez-3.jpg',
      alt: "Mexico's green, white and red flag flies from a long stone government building with rows of green-framed windows in Mexico City.",
    },
  ],
  bellavista: [
    {
      file: 'bellavista-1.jpg',
      alt: 'A multicoloured mosaic spire topped with a cross overlooks Barcelona from Park Güell, with the city and Mediterranean stretching to the horizon.',
    },
    {
      file: 'bellavista-2.jpg',
      alt: 'The blue-green tiled facade of Casa Batlló in Barcelona, with wrought-iron balconies, stone columns and an ornate street lamp.',
    },
    {
      file: 'bellavista-3.jpg',
      alt: "A narrow stone alley in Barcelona's Gothic Quarter, its balconies overflowing with plants and strung with small lights.",
    },
  ],
  'schloss-hof': [
    {
      file: 'schloss-hof-1.jpg',
      alt: "The curved yellow facade of Sanssouci Palace in Potsdam, its green dome and sandstone statues inscribed with 'SANS, SOUCI'.",
    },
    {
      file: 'schloss-hof-2.jpg',
      alt: "The Quadriga statue of four horses and a chariot crowns Berlin's Brandenburg Gate against a pale blue sky.",
    },
    {
      file: 'schloss-hof-3.jpg',
      alt: "Berlin Cathedral's domes rise through falling snow beside the Spree River, with a tour boat passing under a bridge.",
    },
  ],
  'the-larkspur-hotel': [
    {
      file: 'the-larkspur-hotel-1.jpg',
      alt: 'A white-framed window with lace curtains set into a sunlit ochre-yellow wall above a blue-painted baseboard.',
    },
    {
      file: 'the-larkspur-hotel-2.jpg',
      alt: 'Blue and yellow azulejo tiles peel away from an old wall, exposing crumbling plaster and red brick beneath.',
    },
    {
      file: 'the-larkspur-hotel-3.jpg',
      alt: "A white tuk-tuk marked 'Are you tuking to me?' waits on a cobbled Lisbon street lined with tiled facades and passers-by.",
    },
  ],
  'casa-do-douro': [
    {
      file: 'casa-do-douro-1.jpg',
      alt: 'The Douro River turns molten orange at sunset, with silhouetted quayside buildings and moored boats near Porto.',
    },
    {
      file: 'casa-do-douro-2.jpg',
      alt: 'A red cast-iron bench and staircase with red railings stand on a blue-and-white tiled floor in a bright hotel hallway.',
    },
    {
      file: 'casa-do-douro-3.jpg',
      alt: 'A stone arch bridge spans green river water beside a deep-red riverside building with white-framed windows and a terrace.',
    },
  ],
  'casa-verde': [
    {
      file: 'casa-verde-1.jpg',
      alt: 'A yellow corner house with a pink stone arcade stands above a cobbled street where people walk past a wall of bougainvillea.',
    },
    {
      file: 'casa-verde-2.jpg',
      alt: 'A tall yellow archway frames a street running beside a long, weathered wall, with cars and a motorcyclist passing through.',
    },
    {
      file: 'casa-verde-3.jpg',
      alt: 'A small iron balcony with terracotta pots of red geraniums and a tall cactus stands against a vivid orange wall.',
    },
  ],
  miradouro: [
    {
      file: 'miradouro-1.jpg',
      alt: 'Lisbon stretches toward the Tagus River, with the 25 de Abril suspension bridge and the Cristo Rei monument on the far bank.',
    },
    {
      file: 'miradouro-2.jpg',
      alt: 'A city at night, with a curved white office building crowned by an eagle sculpture and glass-roofed railway platforms glowing below.',
    },
    {
      file: 'miradouro-3.jpg',
      alt: 'Terracotta rooftops spread across Lisbon toward the Tagus estuary beneath a bright blue sky filled with white clouds.',
    },
  ],
};

/** Room-level photos; multi-room hotels cycle through them. */
export const ROOM_FILES: SeedImageFile[] = [
  {
    file: 'rooms-1.jpg',
    alt: 'A neatly made hotel bed with a striped headboard, white linen and two blue geometrically patterned cushions, flanked by wooden reading lights.',
  },
  {
    file: 'rooms-2.jpg',
    alt: 'A rustic wooden bed with rumpled white bedding and a single pillow in a dimly lit room with a vintage wooden nightstand.',
  },
];

/**
 * Ordered rows for one hotel: three hotel-level photos, then room photos on the first
 * rooms. Each room file is used at most once per hotel — `(hotelId, url)` is unique.
 * Both the full seed and the image-only script use this so they can never drift.
 */
export function hotelImagePlan(
  slug: string,
  roomCount: number,
): HotelImagePlan[] {
  const photos = HOTEL_IMAGES[slug];
  if (!photos) return [];

  const plan: HotelImagePlan[] = photos.map((photo) => ({ ...photo }));
  const roomPhotos = Math.min(roomCount, ROOM_FILES.length);
  for (let index = 0; index < roomPhotos; index += 1) {
    const room = ROOM_FILES[index];
    if (room) plan.push({ ...room, roomIndex: index });
  }
  return plan;
}
