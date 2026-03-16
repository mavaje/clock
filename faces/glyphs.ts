import {clock} from "../clock";
import {svg} from "../xml/svg";
import {point, point_list} from "../point";
import {CalculatedValue} from "../xml/xml";
import {ease, transition} from "../transition";
import {floor, range} from "../math";
import {rotate} from "../transform";

const colour = 'white';

function pixel(n: number): number {
    return (n - 50) ** 2 / 50;
}

export function glyphs() {
    return clock([
        svg.defs({}, [
            svg.mask({id: 'wedge'}, [
                svg.polygon({
                    fill: 'white',
                    points: point_list(
                        [0, 0],
                        point(-100, 0).rotate(-2.5 / 60),
                        point(-100, 0).rotate(2.5 / 60),
                    ).polygon(),
                }),
            ]),
            svg.mask({id: 'wedge-ticker'}, [
                svg.polygon({
                    fill: 'white',
                    points: point_list(
                        [0, 0],
                        point(-100, 0).rotate(-1.5 / 60),
                        point(-100, 0).rotate(-0.5 / 60),
                        [0, 0],
                        point(-100, 0).rotate(0.5 / 60),
                        point(-100, 0).rotate(1.5 / 60),
                    ).polygon(),
                }),
            ]),
            svg.mask({id: 'digit-frame'}, [
                svg.circle({fill: 'white', r: 100}),
                ...[
                    [0, 3, 'url(#wedge)'],
                    [4, 3, 'url(#wedge)'],
                    [8, 1, 'url(#wedge-ticker)'],
                    [10, 3, 'url(#wedge)'],
                    [14, 3, 'url(#wedge)'],
                    [18, 1, 'url(#wedge-ticker)'],
                    [20, 3, 'url(#wedge)'],
                    [24, 3, 'url(#wedge)'],
                ].flatMap(([r, w, mask]: [number, number, string]) => [
                    svg.circle({fill: 'black', r: pixel(1 + r), mask}),
                    svg.circle({fill: 'white', r: pixel(1 + r + w)}),
                ]),
            ]),
            svg.mask({id: 'digit-pattern-0'}, [
                svg.polygon({
                    fill: 'white',
                    points: point_list(
                        ...[
                            [5, 2],
                            [8, 2],
                            [13, 1],
                            [19, 1],
                            [21, 1],
                            [27, 3],
                            [33, 1],
                            [43, 5],
                            [57, 1],
                        ].flatMap(([s, w]) => [
                            point(0, 0),
                            point(-100, 0).rotate(-(s - 2.5) / 60),
                            point(-100, 0).rotate(-(s + w - 2.5) / 60),
                        ]),
                    ).polygon(),
                }),
            ]),
            svg.mask({id: 'digit-pattern-1'}, [
                svg.polygon({
                    fill: 'white',
                    points: point_list(
                        ...[
                            [1, 3],
                            [13, 1],
                            [15, 1],
                            [19, 1],
                            [21, 1],
                            [23, 3],
                            [27, 3],
                            [31, 1],
                            [33, 1],
                            [37, 1],
                            [39, 1],
                            [43, 5],
                            [49, 1],
                            [51, 1],
                            [55, 1],
                            [57, 1],
                        ].flatMap(([s, w]) => [
                            point(0, 0),
                            point(-100, 0).rotate(-(s - 2.5) / 60),
                            point(-100, 0).rotate(-(s + w - 2.5) / 60),
                        ]),
                    ).polygon(),
                }),
            ]),
            svg.mask({id: 'digit-pattern-2'}, [
                svg.polygon({
                    fill: 'white',
                    points: point_list(
                        ...[
                            [5, 5],
                            [15, 1],
                            [31, 1],
                            [37, 1],
                        ].flatMap(([s, w]) => [
                            point(0, 0),
                            point(-100, 0).rotate(-(s - 2.5) / 60),
                            point(-100, 0).rotate(-(s + w - 2.5) / 60),
                        ]),
                    ).polygon(),
                }),
            ]),
            svg.mask({id: 'ticker-pattern'}, [
                svg.polygon({
                    fill: 'white',
                    points: point_list(
                        ...range(0, 60, 2)
                            .flatMap(p => [
                                point(0, 0),
                                point(-100, 0).rotate(-(p - 2.5) / 60),
                                point(-100, 0).rotate(-(p - 1.5) / 60),
                            ]),
                    ).polygon(),
                }),
            ]),
        ]),
        svg.circle({
            fill: 'black',
            r: 50,
        }),
        ...([
            [0, ({time}) => floor(time.hour.n / 10) / 10],
            [4, ({time}) => time.hour.n % 10 / 10],
            [10, ({time}) => floor(time.minute.n / 10) / 10],
            [14, ({time}) => time.minute.n % 10 / 10],
            [20, ({time}) => floor(time.second.n / 10) / 10],
            [24, ({time}) => time.second.n % 10 / 10],
        ] as [number, CalculatedValue<number>][]).map(([offset, value]) => svg.g({
            transform: transition(value, {format: rotate, timing: ease}),
        }, [
            svg.circle({fill: colour, r: pixel(offset || -1), mask: 'url(#digit-pattern-0)', style: 'mix-blend-mode: lighten'}),
            svg.circle({fill: 'black', r: pixel(offset + 2)}),
            svg.circle({fill: colour, r: pixel(offset + 2), mask: 'url(#digit-pattern-1)', style: 'mix-blend-mode: lighten'}),
            svg.circle({fill: 'black', r: pixel(offset + 3)}),
            svg.circle({fill: colour, r: pixel(offset + 3), mask: 'url(#digit-pattern-2)', style: 'mix-blend-mode: lighten'}),
            svg.circle({fill: 'black', r: pixel(offset + 5)}),
        ])),
        svg.g({
            style: 'mix-blend-mode: lighten',
            transform: transition(({time}) => floor(time.second.f * 120) / 60, {format: rotate, timing: ease}),
        }, [
            svg.circle({fill: colour, r: pixel(8), mask: 'url(#ticker-pattern)'}),
            svg.circle({fill: 'black', r: pixel(11)}),
            svg.circle({fill: colour, r: pixel(18), mask: 'url(#ticker-pattern)'}),
            svg.circle({fill: 'black', r: pixel(21)}),
        ]),
        svg.polygon({
            fill: colour,
            mask: 'url(#digit-frame)',
            points: point_list(
                [0, 0],
                point(-100, 0).rotate(-3.5 / 60),
                point(-100, 0).rotate(3.5 / 60),
            ).polygon(),
        }),
    ]);
}
