export function resolve(value, state) {
    return typeof value === 'function'
        ? value(state)
        : value;
}
export function calculate(attributes, operation) {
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
                .map(([key, value]) => [key, resolve(value, state)]));
            return resolve(operation(primitives), state);
        };
    }
    else {
        return operation(attributes);
    }
}
export class XML {
    constructor() {
        this._children = [];
        this.renderers = [];
    }
    attribute(key, value) {
        if (typeof value === 'function') {
            this.renderers.push(state => this.attribute(key, resolve(value, state)));
        }
        else {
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
    attributes(attributes) {
        Object.entries(attributes)
            .forEach(([key, value]) => {
            if (value !== undefined)
                this.attribute(key, value);
        });
        return this;
    }
    add_class(...classes) {
        this.element.classList.add(...classes.filter(Boolean));
        return this;
    }
    children(...children) {
        children.forEach(child => {
            if (child instanceof XML) {
                this._children.push(child);
                this.element.append(child.element);
            }
            else {
                const node = document.createTextNode('');
                if (typeof child === 'function') {
                    this.renderers.push(state => node.data = String(child(state)));
                }
                else {
                    node.data = String(child);
                }
                this.element.append(node);
            }
        });
        return this;
    }
    render(state) {
        this.renderers.forEach(renderer => renderer(state));
        this._children.forEach(child => child.render(state));
    }
}
