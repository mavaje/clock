
export function pad(n: number, places: number): string {
    return n.toString().padStart(places, '0');
}

export function ordinal_suffix(n: number): string {
    if (n % 100 - n % 10 !== 10) {
        switch (n % 10) {
            case 1:
                return 'st';
            case 2:
                return 'nd';
            case 3:
                return 'rd';
        }
    }

    return 'th';
}

export function ordinal(n: number): string {
    return `${n}${ordinal_suffix(n)}`;
}
