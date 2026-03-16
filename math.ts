
export const pi = Math.PI;

export const min = Math.min;
export const max = Math.max;

export function clamp(value: number, min: number, max: number): number {
    return Math.max(Math.min(value, max), min);
}

export const round = Math.round;
export const floor = Math.floor;
export const ceiling = Math.ceil;

export const absolute = Math.abs;

export function sin(turn: number): number {
    return Math.sin(2 * pi * turn);
}

export function cos(turn: number): number {
    return Math.cos(2 * pi * turn);
}

export function range(start: number, end?: number, step: number = 1): number[] {
    if (end === undefined) {
        [start, end] = [0, start];
    }

    const values = [];
    for (let i = start; step < 0 ? i > end : i < end; i += step) {
        values.push(i);
    }
    return values;
}
