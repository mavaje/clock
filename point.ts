import {cos, sin} from "./math";
import {Attributes} from "./xml/xml";

export class Point {

    constructor(
        public x: number,
        public y: number,
    ) {
    }

    rotate(turn: number) {
        return new Point(
            this.x * cos(turn) - this.y * sin(turn),
            this.y * cos(turn) + this.x * sin(turn),
        );
    }

    attributes(x_name: string = 'x', y_name: string = 'y'): Attributes {
        return {
            [x_name]: this.x,
            [y_name]: this.y,
        };
    }

    translation(): string {
        return `translate(${this})`;
    }

    scale(): string {
        return `scale(${this})`;
    }

    to_string() {
        return `${this.x},${this.y}`;
    }

    toString() {
        return this.to_string();
    }
}

export class PointList {

    constructor(
        private points: Point[],
    ) {}

    static from(points: ([number, number] | Point)[]): PointList {
        return new PointList(points.map(p => {
            return Array.isArray(p)
                ? new Point(p[0], p[1])
                : new Point(p.x, p.y);
        }));
    }

    rotate(turn: number) {
        return new PointList(this.points.map(p => p.rotate(turn)));
    }

    polygon(): string {
        return this.points.join(' ');
    }

    path(): string {
        return this.points
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${p}`)
            .join(' ');
    }
}

export function point(x: number, y: number) {
    return new Point(x, y);
}

export function point_list(...points: ([number, number]|Point)[]) {
    return new PointList(points.map(p => p instanceof Point ? p : new Point(...p)));
}
