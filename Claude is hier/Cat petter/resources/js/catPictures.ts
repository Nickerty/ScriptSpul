// The cat pictures in public/images/. Purely decorative, so kept apart from gameData.ts.

/** How many cat-N.jpg pictures there are. Add a cat-22.jpg and raise this to 22. */
export const CAT_PICTURE_COUNT = 21;

/** "/images/cat-1.jpg" … "/images/cat-21.jpg" */
export const CAT_PICTURES: string[] = Array.from(
    { length: CAT_PICTURE_COUNT },
    (_, i) => `/images/cat-${i + 1}.jpg`,
);

/** Ziggy showing his tummy: the only picture shown during Tummy Time. */
export const ZIGGY_TUMMY_PICTURE = '/images/ziggy-tummy.jpg';
