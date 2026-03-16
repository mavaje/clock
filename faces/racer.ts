import {clock} from "../clock";
import {svg} from "../xml/svg";
import {point, point_list} from "../point";
import {ticks} from "../ticks";
import {number_ring} from "../number_ring";
import {round} from "../math";

export function racer({ highlight = '#ff3f00'}) {
    return clock([
        svg.circle({
            fill: 'black',
            r: 50,
        }),
        svg.g({
            fill: 'white',
            transform: ({time}) => point(0, 250).rotate(time.hour.f * 2).translation(),
        }, [
            ticks({count: 720, radius: 260, length: 1, width_outer: 0.5, width_inner: 0.4}),
            ticks({count: 144, radius: 260, length: 2, width_outer: 0.75, width_inner: 0.6}),
            ticks({count: 72, radius: 260, length: 4, width_outer: 1, width_inner: 0.7}),
            ticks({count: 24, radius: 260, length: 6, width_outer: 1.25, width_inner: 0.8}),
            ticks({count: 12, radius: 260, length: 8, width_outer: 1.6, width_inner: 1}),
            number_ring({
                radius: 240,
                font_family: 'monospace',
            }),
            number_ring({
                radius: 240,
                font_family: 'monospace',
                font_size: 6,
                start_position: 1.5,
                format: value => `${value}•30`,
            }),
        ]),
        svg.polygon({
            fill: highlight,
            points: ({time}) => point_list(
                [0, 0],
                [1.5, 50],
                [-1.5, 50],
            ).rotate(time.hour.f * 2).polygon(),
        }),
        svg.g({
            fill: 'white',
            transform: ({time}) => point(0, -30).rotate(time.hour.f * 2).translation(),
        }, [
            ticks({count: 60, radius: 17, length: 1, width_outer: 0.5, width_inner: 0.3}),
            ticks({count: 12, radius: 17, length: 2, width_outer: 0.75, width_inner: 0.5}),
            svg.g({
                fill: highlight,
            }, [
                svg.circle({r: 1}),
                svg.polygon({
                    points: ({time}) => point_list(
                        [0, -14],
                        [1, 0],
                        [-1, 0],
                    ).rotate(time.second.f).polygon(),
                }),
            ]),
        ]),
        svg.g({
            transform: ({time}) => point(-30, -22).rotate(time.hour.f * 2).translation(),
        }, [
            svg.circle({
                fill: 'none',
                stroke: 'white',
                stroke_width: 0.5,
                r: 10,
            }),
            svg.text({
                fill: 'white',
                text_anchor: 'middle',
                dominant_baseline: 'central',
                font_family: 'monospace',
                font_size: 12,
                transform: 'scale(1,0.5)',
            }, [
                ({time}) => time.day.n,
            ]),
            svg.text({
                fill: highlight,
                text_anchor: 'middle',
                dominant_baseline: 'central',
                font_family: 'monospace',
                font_size: 6,
                x: 0, y: -10,
                transform: 'scale(1,0.5)',
            }, [
                ({time}) => time.weekday.AAA,
            ]),
            svg.text({
                fill: highlight,
                text_anchor: 'middle',
                dominant_baseline: 'central',
                font_family: 'monospace',
                font_size: 6,
                x: 0, y: 10,
                transform: 'scale(1,0.5)',
            }, [
                ({time}) => time.month.AAA,
            ]),
        ]),
        svg.g({
            transform: ({time}) => point(30, -22).rotate(time.hour.f * 2).translation(),
        }, [
            svg.circle({
                fill: 'none',
                stroke: 'white',
                stroke_width: 0.5,
                r: 10,
            }),
            svg.text({
                fill: 'white',
                text_anchor: 'middle',
                dominant_baseline: 'central',
                font_family: 'monospace',
                font_size: 8,
                x: 0, y: -8,
                transform: 'scale(1,0.5)',
            }, [
                ({battery}) => round(battery.level * 100),
            ]),
            svg.g({
                fill: ({battery}) => battery.level < 0.2 ? highlight : 'white',
            }, [
                svg.rect({
                    x: -8, y: -1,
                    width: 16,
                    height: 2,
                    opacity: 0.4,
                }),
                svg.rect({
                    x: -8, y: -1,
                    width: ({battery}) => 16 * battery.level,
                    height: 2,
                }),
            ]),
            svg.polygon({
                fill: highlight,
                opacity: ({battery}) => battery.is_charging ? 1 : 0,
                points: point_list(
                    [-5, 5],
                    [-0.5, 5],
                    [-0.5, 2],
                    [5, 5],
                    [0.5, 5],
                    [0.5, 8],
                ).polygon(),
            }),
        ]),
        svg.g({
            transform: ({time}) => point(10, 40).rotate(time.hour.f * 2).translation(),
        }, [
            svg.text({
                fill: highlight,
                text_anchor: 'middle',
                dominant_baseline: 'central',
                font_family: 'monospace',
                font_size: 8,
                transform: 'scale(1,0.5)',
            }, [
                ({time}) => time.hour.AM,
            ]),
        ]),
    ]);
}
