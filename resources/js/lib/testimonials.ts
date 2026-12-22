import type { Testimonial } from '../types';

/** First letter of the first and of the last word: "Ada Example" becomes "AE". */
export function initials(name: string): string {
    const words = name.trim().split(/\s+/);
    const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;

    return picked
        .map((word) => Array.from(word ?? '')[0] ?? '')
        .join('')
        .toUpperCase();
}

/** The mean of the ratings that were given, or null if none was. */
export function averageRating(items: Testimonial[]): { score: number; count: number } | null {
    const ratings = items.flatMap(({ rating }) => (rating ? [Number(rating)] : []));

    if (ratings.length === 0) return null;

    return {
        score: ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length,
        count: ratings.length,
    };
}
