import {current_time, Time} from "./time";
import {Battery, current_battery} from "./battery";

export type State = {
    time: Time;
    battery: Battery;
}

export function current_state(): State {
    return {
        time: current_time(),
        battery: current_battery(),
    };
}
