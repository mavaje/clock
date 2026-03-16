import {svg} from "./xml/svg";
import {AttributeValue, calculate} from "./xml/xml";
import {range} from "./math";
import {point} from "./point";

export type NumberRingOrientation = 'upright' | 'inwards' | 'outwards';

export type NumberRingOptions = {
    start?: number;
    end?: number;
    step?: number;
    start_position?: AttributeValue<number>;
    format?: (value: number) => AttributeValue;
    rotation?: AttributeValue<number>;
    orientation?: NumberRingOrientation;
    cx?: AttributeValue<number>;
    cy?: AttributeValue<number>;
    radius?: AttributeValue<number>;
    fill?: AttributeValue<string>;
    font_family?: AttributeValue<string>;
    font_weight?: AttributeValue;
    font_size?: AttributeValue;
};

export function number_ring(options: NumberRingOptions = {}) {
    const {
        step = 1,
        start = step < 0 ? 12 : step,
        end = step < 0 ? -step : 12,
        start_position = 1,
        format = value => value,
        orientation = 'upright',
        cx = 0,
        cy = 0,
        rotation = 0,
        radius = 40,
        fill,
        font_family,
        font_weight,
        font_size,
    } = options;

    const count = Math.floor(Math.abs((end - start) / step)) + 1;

    return svg.g({
        transform: calculate(
            {cx, cy, rotation},
            ({cx, cy, rotation}) => `translate(${cx}, ${cy}) rotate(${360 * rotation})`,
        ),
        text_anchor: 'middle',
        dominant_baseline: 'central',
        fill,
        font_family,
        font_weight,
        font_size,
    }, range(start, end + step, step).map((value, i) => {
        return svg.text({
            transform: calculate({radius, start_position}, ({radius, start_position}) => {
                const turns = (i + start_position) / count;
                return {
                    upright: point(0, -radius).rotate(turns).translation(),
                    inwards: [`rotate(${360 * turns})`, point(0, -radius).translation()].join(' '),
                    outwards: [`rotate(${360 * (turns + 0.5)})`, point(0, radius).translation()].join(' '),
                }[orientation];
            }),
        }, [
            format(value),
        ]);
    }));
}
