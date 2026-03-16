import { XML } from "./xml";
export class SVG extends XML {
    constructor(tag_name) {
        super();
        this.element = document.createElementNS('http://www.w3.org/2000/svg', tag_name);
    }
}
export const svg = new Proxy({}, {
    get(_, property) {
        return (attributes = {}, children = []) => new SVG(property)
            .attributes(attributes)
            .children(...children);
    }
});
