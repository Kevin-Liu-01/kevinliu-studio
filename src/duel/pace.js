// How the picture keeps an even beat. A screen asks for 60 or 120 pictures a second; a machine that makes most of them and misses the rest
// looks slower than one that makes every second one. So a fast screen gets all of them while it can, then all of them a little less
// sharp, then every other one at full sharpness; and where even that is late, fewer pixels. It never climbs back in the same visit, so
// the picture does not swing between the two.
/** @param {{ cap: number, floor?: number }} o the sharpness to start at, and the least it goes down to */
export function pacer({ cap, floor = 1 }) {
  let sharp = cap, every = 1, last = -1e9, beat = 1000 / 60, rest = 2000, seen = 0, late = 0, quick = 0;
  return {
    get sharp() { return sharp; }, get every() { return every; }, get beat() { return beat; },
    /** Is this one of the screen's beats that gets a picture? By the clock, since a busy browser leaves beats out. */
    due(/** @type {number} */ now) { if (every > 1 && now - last < beat * (every - 0.5)) return false; last = now; return true; },
    /** The screen's own beat, heard while nothing is drawn: a fast one shows itself, since a 60 Hz screen never comes round inside 11 ms. */
    hear(/** @type {number} */ ms) { if (ms > 3 && ms < 11 && ++quick > 8) beat = 1000 / 120; },
    /** Start listening again: after a pause, a load, a change of size. */
    settle(ms = 1500) { rest = ms; seen = late = 0; },
    /** One picture came `ms` after the last. True when the sharpness changed. */
    took(/** @type {number} */ ms) {
      if (every === 1) this.hear(ms);
      if (rest > 0) { rest -= ms; return false; }
      const due = beat * every; seen++; if (ms > due * 1.35) late++;
      if (seen < 60) return false;
      const bad = late / seen; seen = late = 0;
      if (beat < 10 && every === 1) {
        if (bad <= 0.12) return false;
        rest = 1000; if (sharp > 1.5) { sharp = 1.5; return true; }
        every = 2; const was = sharp; sharp = cap; return was !== sharp;
      }
      if (bad > 0.3 && sharp > floor) { sharp = Math.max(floor, sharp - 0.25); rest = 1000; return true; }
      return false;
    },
  };
}
