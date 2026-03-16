import {Attributes, Child, XML} from "./xml";

export class SVG<
    T extends keyof SVGElementTagNameMap = keyof SVGElementTagNameMap,
> extends XML<SVGElementTagNameMap[T]> {

    constructor(tag_name: T) {
        super();

        this.element = document.createElementNS('http://www.w3.org/2000/svg', tag_name);
    }
}

export const svg = new Proxy(
    {},
    {
        get(_, property) {
            return (attributes: Attributes = {}, children: Child[] = []) =>
                new SVG(property as keyof SVGElementTagNameMap)
                    .attributes(attributes)
                    .children(...children);
        }
    },
) as {
    [T in keyof SVGElementTagNameMap]: (attributes?: Attributes, children?: Child[]) => SVG<T>
};
