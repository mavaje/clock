import {AttributeValue, PrimitiveValue, resolve} from "./xml/xml";
import {absolute, clamp} from "./math";
import {rotate} from "./transform";
import {point} from "./point";

export type TimingFunction = (t: number) => number;

export type TransitionOptions = {
    duration?: number;
    timing?: TimingFunction;
    format?: (value: number) => PrimitiveValue;
    rotation?: number;
};

export const linear: TimingFunction = (t: number) => t;

export const ease: TimingFunction = cubic_bezier(0.25, 0.1, 0.25, 1);
export const ease_in: TimingFunction = cubic_bezier(0.42, 0, 1, 1);
export const ease_out: TimingFunction = cubic_bezier(0, 0, 0.58, 1);
export const ease_in_out: TimingFunction = cubic_bezier(0.42, 0, 0.58, 1);

export function cubic_bezier(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    error: number = 0.0001,
): TimingFunction {
    const p1 = point(clamp(x1, 0, 1), y1);
    const p2 = point(clamp(x2, 0, 1), y2);

    return (x: number) => {
        let min: number = 0;
        let max: number = 1;

        while (true) {
            const t = (min + max) / 2;
            const tn = 1 - t;
            const tx = 3 * tn * tn * t * p1.x + 3 * tn * t * t * p2.x + t * t * t;
            const ty = 3 * tn * tn * t * p1.y + 3 * tn * t * t * p2.y + t * t * t;
            if (absolute(tx - x) < error) {
                return ty;
            } else if (tx < x) {
                min = t;
            } else {
                max = t;
            }
        }
    }
}

export function transition(
    value: AttributeValue<number>,
    options: TransitionOptions = {},
): AttributeValue {
    const {
        duration = 0.4,
        timing = linear,
        format = v => v,
        rotation = format === rotate ? 1 : null,
    } = options;

    if (typeof value !== 'function') {
        return format(value);
    }

    let start_time: number = null;
    let current: number = null;
    let last_target: number = null;

    return state => {
        const time = state.time.millisecond.epoch / 1000;
        const target = resolve(value, state);

        current ??= target;

        if (target === last_target && time - start_time < duration) {
            const t = timing((time - start_time) / duration);
            let delta = target - current;
            if (rotation !== null && absolute(delta) > rotation / 2) {
                delta = delta % rotation;
                if (delta > rotation / 2) delta -= rotation;
                if (delta < -rotation / 2) delta += rotation;
            }
            current += delta * t;
        } else {
            start_time = time;
            last_target = target;
        }

        return format(current);
    };
}
