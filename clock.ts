import {svg} from "./xml/svg";
import {current_state} from "./state/state";
import {Child} from "./xml/xml";

export function clock(elements: Child[]) {
    const root = svg.svg({
            xmlns: 'http://www.w3.org/2000/svg',
            viewBox: '-50 -50 100 100',
            width: 512,
            height: 512,
        }, elements);

    const render = () => {
        root.render(current_state());
        window.requestAnimationFrame(render);
    }

    render();

    return root;
}
