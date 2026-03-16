import {svg} from "./xml/svg";
import {AttributeValue, calculate} from "./xml/xml";
import {point_list} from "./point";
import {range} from "./math";

export type TickOptions = {
    count?: number;
    cx?: AttributeValue<number>;
    cy?: AttributeValue<number>;
    rotation?: AttributeValue<number>;
    radius?: AttributeValue<number>;
    length?: AttributeValue<number>;
    width?: AttributeValue<number>;
    width_outer?: AttributeValue<number>;
    width_inner?: AttributeValue<number>;
    fill?: AttributeValue<string>;
};

export function ticks(options: TickOptions = {}) {
    const {
        count = 12,
        cx = 0,
        cy = 0,
        rotation = 0,
        radius = 50,
        length = 8,
        width = 1,
        width_outer = width,
        width_inner = width,
        fill,
    } = options;

    return svg.g({
        fill,
        transform: calculate(
            {cx, cy, rotation},
            ({cx, cy, rotation}) => `translate(${cx}, ${cy}) rotate(${360 * rotation})`,
        ),
    }, range(count).map((_, i) =>
         svg.polygon({
            points: calculate({
                radius,
                length,
                width_outer,
                width_inner,
            }, ({
                 radius,
                 length,
                 width_outer,
                 width_inner,
             }) => point_list(
                [-width_outer / 2, radius],
                [width_outer / 2, radius],
                [width_inner / 2, radius - length],
                [-width_inner / 2, radius - length],
            ).rotate(i / count).polygon()),
        })
    ));
}
