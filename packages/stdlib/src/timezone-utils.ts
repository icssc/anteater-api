/**
 * The timezone UCI is in. Covers both PST and PDT.
 */
export const UCI_TIME_ZONE = "America/Los_Angeles";

interface UciParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

const toUciZoned = (instant: Date) =>
  Temporal.Instant.fromEpochMilliseconds(instant.getTime()).toZonedDateTimeISO(UCI_TIME_ZONE);

/**
 * Gets the date and time at UCI for the given instant.
 * Months are 1-12, hours are 0-23, and weekdays are 0 (Sunday) to 6 (Saturday).
 * @example getUciParts(new Date("2026-11-18T03:00:00Z")); // { year: 2026, month: 11, day: 17, ...}
 */
export function getUciParts(instant = new Date()): UciParts {
  const { year, month, day, hour, minute, second, dayOfWeek } = toUciZoned(instant);
  // Temporal numbers weekdays 1 (Monday) to 7 (Sunday)
  return { year, month, day, hour, minute, second, weekday: dayOfWeek % 7 };
}

/**
 * Gets the date and time at UCI as a naive `Date`, i.e. one whose UTC fields hold the UCI time.
 * Read it with `getUTC*` methods, or compare it against `timestamp without time zone` columns.
 * @example toUciNaive(new Date("2026-11-18T03:00:00Z")); // 2026-11-17T19:00:00.000Z
 */
export function toUciNaive(instant = new Date()): Date {
  const { year, month, day, hour, minute, second } = getUciParts(instant);
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second));
}

/**
 * Gets the date at UCI for the given instant as YYYY-MM-DD, optionally offset by some days.
 * @example uciDateString(new Date("2026-11-18T03:00:00Z")); // "2026-11-17"
 * @example uciDateString(new Date("2026-12-31T20:00:00Z"), 1); // "2027-01-01"
 */
export function uciDateString(instant = new Date(), addDays = 0): string {
  return toUciZoned(instant).toPlainDate().add({ days: addDays }).toString();
}

/**
 * Converts a date and time at UCI to the instant it represents, accounting for daylight saving.
 * Months are 1-12 and hours are 0-23.
 * @example fromUciWallClock(2026, 11, 17, 19, 0); // 2026-11-18T03:00:00.000Z
 * @example fromUciWallClock(2026, 7, 1, 5, 0); // 2026-07-01T12:00:00.000Z
 *
 * Times skipped by the DST "spring forward" (e.g. 2:30am) are moved forward an hour.
 */
export function fromUciWallClock(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): Date {
  const wallClock = Temporal.PlainDateTime.from({ year, month, day, hour, minute, second });
  return new Date(wallClock.toZonedDateTime(UCI_TIME_ZONE).epochMilliseconds);
}
