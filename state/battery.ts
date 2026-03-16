
export type Battery = {
    level: number;
    is_charging: boolean;
}

let BATTERY: Battery = {
    level: 0,
    is_charging: false,
};

export function current_battery() {
    return BATTERY;
}

export function update_battery(battery: any) {
    BATTERY = {
        level: battery.level,
        is_charging: battery.charging,
    };
}

// @ts-ignore
navigator.getBattery().then(b => {
    update_battery(b);
    b.addEventListener('chargingchange', () => update_battery(b));
    b.addEventListener('chargingtimechange', () => update_battery(b));
    b.addEventListener('dischargingtimechange', () => update_battery(b));
    b.addEventListener('levelchange', () => update_battery(b));
});
