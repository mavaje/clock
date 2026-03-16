import {State} from "../state/state";

export type PrimitiveValue = string | number;
export type CalculatedValue<T extends PrimitiveValue = PrimitiveValue> = (state: State) => T;

export type AttributeKey = string;
export type AttributeValue<T extends PrimitiveValue = PrimitiveValue> = T | CalculatedValue<T>;
export type Attributes = Record<AttributeKey, AttributeValue>;
export type Child = PrimitiveValue | CalculatedValue | Element | XML;

export function resolve<T extends PrimitiveValue>(value: AttributeValue<T>, state: State): T {
    return typeof value === 'function'
        ? value(state)
        : value;
}

export function calculate<A extends Attributes>(
    attributes: A,
    operation: (attributes: {
        [K in keyof A]: A[K] extends AttributeValue<string> ? string : number;
    }) => AttributeValue,
): AttributeValue {
    let is_calculated = false;
    for (const value of Object.values(attributes)) {
        if (typeof value === 'function') {
            is_calculated = true;
            break;
        }
    }

    if (is_calculated) {
        return state => {
            const primitives = Object.fromEntries(Object.entries(attributes)
                .map(([key, value]) => [key, resolve(value, state)]))
            return resolve(operation(primitives as any), state);
        };
    } else {
        return operation(attributes as any);
    }
}

export abstract class XML<
    E extends Element = Element,
    A extends Attributes = Attributes,
    C extends Child = Child,
> {

    element: E;

    private _children: XML[] = [];

    renderers: ((state: State) => void)[] = [];

    attribute<K extends keyof A>(key: K, value: A[K]): this {
        if (typeof value === 'function') {
            this.renderers.push(state => this.attribute(key, resolve(value, state) as any));
        } else {
            const key_string = String(key).replace(/_/g, '-');

            switch (key_string) {
                case 'class':
                    return Array.isArray(value)
                        ? this.add_class(...value)
                        : this.add_class(String(value));
                default:
                    this.element.setAttribute(key_string, String(value));
            }
        }

        return this;
    }

    attributes(attributes: A): this;
    attributes(attributes: A): this {
        Object.entries(attributes)
            .forEach(([key, value]) => {
                if (value !== undefined) this.attribute(key, value as any)
            });

        return this;
    }

    add_class(class_name: string): this;
    add_class(...classes: string[]): this;
    add_class(...classes: string[]): this {
        this.element.classList.add(...classes.filter(Boolean));

        return this;
    }

    children(child: C): this;
    children(...children: C[]): this;
    children(...children: C[]): this {
        children.forEach(child => {
            if (child instanceof XML) {
                this._children.push(child);
                this.element.append(child.element);
            } else {
                const node = document.createTextNode('');
                if (typeof child === 'function') {
                    this.renderers.push(state => node.data = String(child(state)));
                } else {
                    node.data = String(child);
                }
                this.element.append(node);
            }
        });

        return this;
    }

    render(state: State) {
        this.renderers.forEach(renderer => renderer(state));
        this._children.forEach(child => child.render(state));
    }
}
