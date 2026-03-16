import {ordinal, ordinal_suffix, pad} from "../string";

interface Millisecond {
    n: number;
    nnn: string;
    f: number;
    epoch: number;
}

interface Second {
    n: number;
    nn: string;
    f: number;
    epoch: number;
}

interface Minute {
    n: number;
    nn: string;
    f: number;
}

interface Hour {
    n: number;
    n12: number;
    nn: string;
    nn12: string;
    f: number;

    a: string;
    A: string;
    am: string;
    AM: string;
}

interface Day {
    n: number;
    nn: string;
    nth: string;
    nTH: string;
    th: string;
    TH: string;
    f: number;
}

interface WeekDay {
    n: number;
    f: number;

    a: string;
    A: string;
    aaa: string;
    Aaa: string;
    AAA: string;
    name: string;
    Name: string;
    NAME: string;
}

interface YearDay {
    n: number;
    nnn: string;
    f: number;
}

interface Week {
    n: number;
    nn: string;
    nth: string;
    nTH: string;
    th: string;
    TH: string;
    f: number;
}

interface Month {
    n: number;
    nn: string;
    f: number;

    a: string;
    A: string;
    aaa: string;
    Aaa: string;
    AAA: string;
    name: string;
    Name: string;
    NAME: string;

    days: number;
}

interface Year {
    n: number;
    nn: string;

    days: number;
}

interface Century {
    n: number;
    nth: string;
    nTH: string;
    th: string;
    TH: string;
}

export interface Time {
    millisecond: Millisecond;
    second: Second;
    minute: Minute;
    hour: Hour;
    day: Day;
    weekday: WeekDay;
    yearday: YearDay;
    week: Week;
    month: Month;
    year: Year;
    century: Century;
}

function name_cases(name: string) {
    const lower = name.toLowerCase();
    const upper = name.toUpperCase();
    return {
        name: lower,
        Name: name,
        NAME: upper,
        aaa: lower.slice(0, 3),
        Aaa: name.slice(0, 3),
        AAA: upper.slice(0, 3),
        a: lower[0],
        A: upper[0],
    }
}

function ordinal_cases(value: number) {
    return {
        n: value,
        nth: ordinal(value),
        nTH: ordinal(value).toUpperCase(),
        th: ordinal_suffix(value),
        TH: ordinal_suffix(value).toUpperCase(),
    };
}

export function current_time(): Time {
    const time: Partial<Time> = {};

    // @ts-ignore
    let instant = Temporal.Now.zonedDateTimeISO();

    if (false) {
        // @ts-ignore
        instant = new Temporal.ZonedDateTime(
            instant.epochNanoseconds * 10n,
            instant.timeZoneId,
            instant.calendarId,
        );
    }

    time.millisecond = {
        n: instant.millisecond,
        nnn: pad(instant.millisecond, 3),
        f: instant.millisecond / 1000,
        epoch: instant.epochMilliseconds,
    };

    time.second = {
        n: instant.second,
        nn: pad(instant.second, 2),
        f: (instant.second + time.millisecond.f) / 60,
        epoch: Math.floor(instant.epochMilliseconds / 1000),
    };

    time.minute = {
        n: instant.minute,
        nn: pad(instant.minute, 2),
        f: (instant.minute + time.second.f) / 60,
    };

    const n12 = ((instant.hour + 11) % 12) + 1;
    const am = instant.hour < 12 ? 'am' : 'pm';
    time.hour = {
        n: instant.hour,
        nn: pad(instant.hour, 2),
        n12,
        nn12: pad(n12, 2),
        f: (instant.hour + time.minute.f) / instant.hoursInDay,
        a: am[0],
        A: am[0].toUpperCase(),
        am,
        AM: am.toUpperCase(),
    };

    time.day = {
        nn: pad(instant.day, 2),
        f: (instant.day - 1 + time.hour.f) / instant.daysInMonth,
        ...ordinal_cases(instant.day),
    };

    time.weekday = {
        n: instant.dayOfWeek,
        f: (instant.dayOfWeek - 1 + time.hour.f) / instant.daysInWeek,
        ...name_cases([
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
        ][instant.dayOfWeek - 1]),
    };

    time.yearday = {
        n: instant.dayOfYear,
        nnn: pad(instant.dayOfYear, 3),
        f: (instant.dayOfYear - 1 + time.hour.f) / instant.daysInYear,
    };

    time.week = {
        nn: pad(instant.weekOfYear, 2),
        f: time.yearday.f,
        ...ordinal_cases(instant.weekOfYear),
    };

    time.month = {
        n: instant.month,
        nn: pad(instant.month, 2),
        f: time.yearday.f,
        days: instant.daysInMonth,
        ...name_cases([
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
        ][instant.month - 1]),
    };

    time.year = {
        n: instant.year,
        nn: pad(instant.year % 100, 2),
        days: instant.daysInYear,
    };

    time.century = {
        ...ordinal_cases(instant.year),
    };

    return time as Time;
}
