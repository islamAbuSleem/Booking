/**
 * Editorial photography for the home page's autumn destination strip, keyed by
 * city. Cities without an entry fall back to the stay's own cover image.
 * Credits live in `public/images/hotels/CREDITS.md`.
 */
export interface DestinationImage {
  image: string
  alt: string
}

export const DESTINATION_IMAGES: Record<string, DestinationImage> = {
  Berlin: {
    image: '/images/home/berlin-autumn.jpg',
    alt: 'Autumn treetops and a long avenue seen through a round opening',
  },
  Copenhagen: {
    image: '/images/hotels/hotel-nord-2.jpg',
    alt: 'Harbour with boats beside tall buildings',
  },
  Lisbon: {
    image: '/images/hotels/the-larkspur-hotel-2.jpg',
    alt: 'Blue and yellow azulejo tiles on a weathered wall',
  },
  Porto: {
    image: '/images/hotels/casa-do-douro-2.jpg',
    alt: 'Red staircase and tiled floor in a hotel interior',
  },
}
