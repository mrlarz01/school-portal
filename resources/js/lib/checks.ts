/** Quick checks for the browser. The server has the final say on all of them. */

export const isBlank = (value: string) => value.trim() === '';

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export function isPhone(value: string) {
    const digits = value.replace(/\D/g, '').length;

    return digits >= 7 && digits <= 15;
}
