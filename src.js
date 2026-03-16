// xml/xml.ts
function resolve(value, state) {
  return typeof value === "function" ? value(state) : value;
}
function calculate(attributes, operation) {
  let is_calculated = false;
  for (const value of Object.values(attributes)) {
    if (typeof value === "function") {
      is_calculated = true;
      break;
    }
  }
  if (is_calculated) {
    return (state) => {
      const primitives = Object.fromEntries(Object.entries(attributes).map(([key, value]) => [key, resolve(value, state)]));
      return resolve(operation(primitives), state);
    };
  } else {
    return operation(attributes);
  }
}
var XML = class _XML {
  constructor() {
    this._children = [];
    this.renderers = [];
  }
  attribute(key, value) {
    if (typeof value === "function") {
      this.renderers.push((state) => this.attribute(key, resolve(value, state)));
    } else {
      const key_string = String(key).replace(/_/g, "-");
      switch (key_string) {
        case "class":
          return Array.isArray(value) ? this.add_class(...value) : this.add_class(String(value));
        default:
          this.element.setAttribute(key_string, String(value));
      }
    }
    return this;
  }
  attributes(attributes) {
    Object.entries(attributes).forEach(([key, value]) => {
      if (value !== void 0) this.attribute(key, value);
    });
    return this;
  }
  add_class(...classes) {
    this.element.classList.add(...classes.filter(Boolean));
    return this;
  }
  children(...children) {
    children.forEach((child) => {
      if (child instanceof _XML) {
        this._children.push(child);
        this.element.append(child.element);
      } else {
        const node = document.createTextNode("");
        if (typeof child === "function") {
          this.renderers.push((state) => node.data = String(child(state)));
        } else {
          node.data = String(child);
        }
        this.element.append(node);
      }
    });
    return this;
  }
  render(state) {
    this.renderers.forEach((renderer) => renderer(state));
    this._children.forEach((child) => child.render(state));
  }
};

// xml/svg.ts
var SVG = class extends XML {
  constructor(tag_name) {
    super();
    this.element = document.createElementNS("http://www.w3.org/2000/svg", tag_name);
  }
};
var svg = new Proxy(
  {},
  {
    get(_, property) {
      return (attributes = {}, children = []) => new SVG(property).attributes(attributes).children(...children);
    }
  }
);

// string.ts
function pad(n, places) {
  return n.toString().padStart(places, "0");
}
function ordinal_suffix(n) {
  if (n % 100 - n % 10 !== 10) {
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
    }
  }
  return "th";
}
function ordinal(n) {
  return `${n}${ordinal_suffix(n)}`;
}

// state/time.ts
function name_cases(name) {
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
    A: upper[0]
  };
}
function ordinal_cases(value) {
  return {
    n: value,
    nth: ordinal(value),
    nTH: ordinal(value).toUpperCase(),
    th: ordinal_suffix(value),
    TH: ordinal_suffix(value).toUpperCase()
  };
}
function current_time() {
  const time = {};
  let instant = Temporal.Now.zonedDateTimeISO();
  if (false) {
    instant = new Temporal.ZonedDateTime(
      instant.epochNanoseconds * 10n,
      instant.timeZoneId,
      instant.calendarId
    );
  }
  time.millisecond = {
    n: instant.millisecond,
    nnn: pad(instant.millisecond, 3),
    f: instant.millisecond / 1e3,
    epoch: instant.epochMilliseconds
  };
  time.second = {
    n: instant.second,
    nn: pad(instant.second, 2),
    f: (instant.second + time.millisecond.f) / 60,
    epoch: Math.floor(instant.epochMilliseconds / 1e3)
  };
  time.minute = {
    n: instant.minute,
    nn: pad(instant.minute, 2),
    f: (instant.minute + time.second.f) / 60
  };
  const n12 = (instant.hour + 11) % 12 + 1;
  const am = instant.hour < 12 ? "am" : "pm";
  time.hour = {
    n: instant.hour,
    nn: pad(instant.hour, 2),
    n12,
    nn12: pad(n12, 2),
    f: (instant.hour + time.minute.f) / instant.hoursInDay,
    a: am[0],
    A: am[0].toUpperCase(),
    am,
    AM: am.toUpperCase()
  };
  time.day = {
    nn: pad(instant.day, 2),
    f: (instant.day - 1 + time.hour.f) / instant.daysInMonth,
    ...ordinal_cases(instant.day)
  };
  time.weekday = {
    n: instant.dayOfWeek,
    f: (instant.dayOfWeek - 1 + time.hour.f) / instant.daysInWeek,
    ...name_cases([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ][instant.dayOfWeek - 1])
  };
  time.yearday = {
    n: instant.dayOfYear,
    nnn: pad(instant.dayOfYear, 3),
    f: (instant.dayOfYear - 1 + time.hour.f) / instant.daysInYear
  };
  time.week = {
    nn: pad(instant.weekOfYear, 2),
    f: time.yearday.f,
    ...ordinal_cases(instant.weekOfYear)
  };
  time.month = {
    n: instant.month,
    nn: pad(instant.month, 2),
    f: time.yearday.f,
    days: instant.daysInMonth,
    ...name_cases([
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ][instant.month - 1])
  };
  time.year = {
    n: instant.year,
    nn: pad(instant.year % 100, 2),
    days: instant.daysInYear
  };
  time.century = {
    ...ordinal_cases(instant.year)
  };
  return time;
}

// state/battery.ts
var BATTERY = {
  level: 0,
  is_charging: false
};
function current_battery() {
  return BATTERY;
}
function update_battery(battery) {
  BATTERY = {
    level: battery.level,
    is_charging: battery.charging
  };
}
navigator.getBattery().then((b) => {
  update_battery(b);
  b.addEventListener("chargingchange", () => update_battery(b));
  b.addEventListener("chargingtimechange", () => update_battery(b));
  b.addEventListener("dischargingtimechange", () => update_battery(b));
  b.addEventListener("levelchange", () => update_battery(b));
});

// state/state.ts
function current_state() {
  return {
    time: current_time(),
    battery: current_battery()
  };
}

// clock.ts
function clock(elements) {
  const root = svg.svg({
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "-50 -50 100 100",
    width: 512,
    height: 512
  }, elements);
  const render = () => {
    root.render(current_state());
    window.requestAnimationFrame(render);
  };
  render();
  return root;
}

// math.ts
var pi = Math.PI;
var round = Math.round;
function sin(turn) {
  return Math.sin(2 * pi * turn);
}
function cos(turn) {
  return Math.cos(2 * pi * turn);
}
function range(start, end, step = 1) {
  if (end === void 0) {
    [start, end] = [0, start];
  }
  const values = [];
  for (let i = start; step < 0 ? i > end : i < end; i += step) {
    values.push(i);
  }
  return values;
}

// point.ts
var Point = class _Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  rotate(turn) {
    return new _Point(
      this.x * cos(turn) - this.y * sin(turn),
      this.y * cos(turn) + this.x * sin(turn)
    );
  }
  attributes(x_name = "x", y_name = "y") {
    return {
      [x_name]: this.x,
      [y_name]: this.y
    };
  }
  translation() {
    return `translate(${this})`;
  }
  scale() {
    return `scale(${this})`;
  }
  to_string() {
    return `${this.x},${this.y}`;
  }
  toString() {
    return this.to_string();
  }
};
var PointList = class _PointList {
  constructor(points) {
    this.points = points;
  }
  static from(points) {
    return new _PointList(points.map((p) => {
      return Array.isArray(p) ? new Point(p[0], p[1]) : new Point(p.x, p.y);
    }));
  }
  rotate(turn) {
    return new _PointList(this.points.map((p) => p.rotate(turn)));
  }
  polygon() {
    return this.points.join(" ");
  }
  path() {
    return this.points.map((p, i) => `${i === 0 ? "M" : "L"}${p}`).join(" ");
  }
};
function point(x, y) {
  return new Point(x, y);
}
function point_list(...points) {
  return new PointList(points.map((p) => p instanceof Point ? p : new Point(...p)));
}

// ticks.ts
function ticks(options = {}) {
  const {
    count = 12,
    cx = 0,
    cy = 0,
    rotation = 0,
    radius = 50,
    length = 8,
    width = 1,
    width_outer = width,
    width_inner = width,
    fill
  } = options;
  return svg.g({
    fill,
    transform: calculate(
      { cx, cy, rotation },
      ({ cx: cx2, cy: cy2, rotation: rotation2 }) => `translate(${cx2}, ${cy2}) rotate(${360 * rotation2})`
    )
  }, range(count).map(
    (_, i) => svg.polygon({
      points: calculate({
        radius,
        length,
        width_outer,
        width_inner
      }, ({
        radius: radius2,
        length: length2,
        width_outer: width_outer2,
        width_inner: width_inner2
      }) => point_list(
        [-width_outer2 / 2, radius2],
        [width_outer2 / 2, radius2],
        [width_inner2 / 2, radius2 - length2],
        [-width_inner2 / 2, radius2 - length2]
      ).rotate(i / count).polygon())
    })
  ));
}

// number_ring.ts
function number_ring(options = {}) {
  const {
    step = 1,
    start = step < 0 ? 12 : step,
    end = step < 0 ? -step : 12,
    start_position = 1,
    format = (value) => value,
    orientation = "upright",
    cx = 0,
    cy = 0,
    rotation = 0,
    radius = 40,
    fill,
    font_family,
    font_weight,
    font_size
  } = options;
  const count = Math.floor(Math.abs((end - start) / step)) + 1;
  return svg.g({
    transform: calculate(
      { cx, cy, rotation },
      ({ cx: cx2, cy: cy2, rotation: rotation2 }) => `translate(${cx2}, ${cy2}) rotate(${360 * rotation2})`
    ),
    text_anchor: "middle",
    dominant_baseline: "central",
    fill,
    font_family,
    font_weight,
    font_size
  }, range(start, end + step, step).map((value, i) => {
    return svg.text({
      transform: calculate({ radius, start_position }, ({ radius: radius2, start_position: start_position2 }) => {
        const turns = (i + start_position2) / count;
        return {
          upright: point(0, -radius2).rotate(turns).translation(),
          inwards: [`rotate(${360 * turns})`, point(0, -radius2).translation()].join(" "),
          outwards: [`rotate(${360 * (turns + 0.5)})`, point(0, radius2).translation()].join(" ")
        }[orientation];
      })
    }, [
      format(value)
    ]);
  }));
}

// faces/racer.ts
function racer({ highlight = "#ff3f00" }) {
  return clock([
    svg.circle({
      fill: "black",
      r: 50
    }),
    svg.g({
      fill: "white",
      transform: ({ time }) => point(0, 250).rotate(time.hour.f * 2).translation()
    }, [
      ticks({ count: 720, radius: 260, length: 1, width_outer: 0.5, width_inner: 0.4 }),
      ticks({ count: 144, radius: 260, length: 2, width_outer: 0.75, width_inner: 0.6 }),
      ticks({ count: 72, radius: 260, length: 4, width_outer: 1, width_inner: 0.7 }),
      ticks({ count: 24, radius: 260, length: 6, width_outer: 1.25, width_inner: 0.8 }),
      ticks({ count: 12, radius: 260, length: 8, width_outer: 1.6, width_inner: 1 }),
      number_ring({
        radius: 240,
        font_family: "monospace"
      }),
      number_ring({
        radius: 240,
        font_family: "monospace",
        font_size: 6,
        start_position: 1.5,
        format: (value) => `${value}\u202230`
      })
    ]),
    svg.polygon({
      fill: highlight,
      points: ({ time }) => point_list(
        [0, 0],
        [1.5, 50],
        [-1.5, 50]
      ).rotate(time.hour.f * 2).polygon()
    }),
    svg.g({
      fill: "white",
      transform: ({ time }) => point(0, -30).rotate(time.hour.f * 2).translation()
    }, [
      ticks({ count: 60, radius: 17, length: 1, width_outer: 0.5, width_inner: 0.3 }),
      ticks({ count: 12, radius: 17, length: 2, width_outer: 0.75, width_inner: 0.5 }),
      svg.g({
        fill: highlight
      }, [
        svg.circle({ r: 1 }),
        svg.polygon({
          points: ({ time }) => point_list(
            [0, -14],
            [1, 0],
            [-1, 0]
          ).rotate(time.second.f).polygon()
        })
      ])
    ]),
    svg.g({
      transform: ({ time }) => point(-30, -22).rotate(time.hour.f * 2).translation()
    }, [
      svg.circle({
        fill: "none",
        stroke: "white",
        stroke_width: 0.5,
        r: 10
      }),
      svg.text({
        fill: "white",
        text_anchor: "middle",
        dominant_baseline: "central",
        font_family: "monospace",
        font_size: 12,
        transform: "scale(1,0.5)"
      }, [
        ({ time }) => time.day.n
      ]),
      svg.text({
        fill: highlight,
        text_anchor: "middle",
        dominant_baseline: "central",
        font_family: "monospace",
        font_size: 6,
        x: 0,
        y: -10,
        transform: "scale(1,0.5)"
      }, [
        ({ time }) => time.weekday.AAA
      ]),
      svg.text({
        fill: highlight,
        text_anchor: "middle",
        dominant_baseline: "central",
        font_family: "monospace",
        font_size: 6,
        x: 0,
        y: 10,
        transform: "scale(1,0.5)"
      }, [
        ({ time }) => time.month.AAA
      ])
    ]),
    svg.g({
      transform: ({ time }) => point(30, -22).rotate(time.hour.f * 2).translation()
    }, [
      svg.circle({
        fill: "none",
        stroke: "white",
        stroke_width: 0.5,
        r: 10
      }),
      svg.text({
        fill: "white",
        text_anchor: "middle",
        dominant_baseline: "central",
        font_family: "monospace",
        font_size: 8,
        x: 0,
        y: -8,
        transform: "scale(1,0.5)"
      }, [
        ({ battery }) => round(battery.level * 100)
      ]),
      svg.g({
        fill: ({ battery }) => battery.level < 0.2 ? highlight : "white"
      }, [
        svg.rect({
          x: -8,
          y: -1,
          width: 16,
          height: 2,
          opacity: 0.4
        }),
        svg.rect({
          x: -8,
          y: -1,
          width: ({ battery }) => 16 * battery.level,
          height: 2
        })
      ]),
      svg.polygon({
        fill: highlight,
        opacity: ({ battery }) => battery.is_charging ? 1 : 0,
        points: point_list(
          [-5, 5],
          [-0.5, 5],
          [-0.5, 2],
          [5, 5],
          [0.5, 5],
          [0.5, 8]
        ).polygon()
      })
    ]),
    svg.g({
      transform: ({ time }) => point(10, 40).rotate(time.hour.f * 2).translation()
    }, [
      svg.text({
        fill: highlight,
        text_anchor: "middle",
        dominant_baseline: "central",
        font_family: "monospace",
        font_size: 8,
        transform: "scale(1,0.5)"
      }, [
        ({ time }) => time.hour.AM
      ])
    ])
  ]);
}

// main.js
var test = racer({
  highlight: "#ff3f00"
});
document.body.append(test.element);
