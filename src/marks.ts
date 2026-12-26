import { Temporal } from 'temporal-polyfill';
import { instantToHHMM } from './utils';
import { NANOS_PER_SECOND } from './constants';

export function findDSTTransitions(leftMs: number, rightMs: number, tz: string) {
  const transitions: Array<{ epochMs: number; offsetChangeSecs: number }> = [];
  let current = Temporal.Instant.fromEpochMilliseconds(leftMs).toZonedDateTimeISO(tz);

  while (true) {
    const next = current.getTimeZoneTransition('next');
    if (next === null) break;

    const transitionMs = next.toInstant().epochMilliseconds;
    if (transitionMs > rightMs) break;

    const justBefore = Temporal.Instant.fromEpochMilliseconds(transitionMs - 1).toZonedDateTimeISO(tz);
    const offsetChangeSecs = (next.offsetNanoseconds - justBefore.offsetNanoseconds) / NANOS_PER_SECOND;

    transitions.push({ epochMs: transitionMs, offsetChangeSecs });
    current = next;
  }

  return transitions;
}

export function formatDSTChange(changeSecs: number): string {
  const sign = changeSecs > 0 ? '+' : '\u2212';
  const absSecs = Math.abs(changeSecs);
  const hours = absSecs / 3600;
  if (Number.isInteger(hours)) return `${sign}${hours}h`;
  return `${sign}${Math.round(absSecs / 60)}m`;
}

export function generateMarks(left: number, right: number, tz: string) {
  const hours = [];
  const currentYear = Temporal.Now.zonedDateTimeISO(tz).year;

  let epoch = left;

  while (epoch < right) {
    const t = Temporal.Instant.fromEpochMilliseconds(epoch)
      .add({ hours: 1 })
      .toZonedDateTimeISO(tz)
    const showDayLabel = t.hour === 0;
    const isDifferentYear = showDayLabel && t.year !== currentYear;
    hours.push({
      time: t.toInstant().epochMilliseconds,
      text: instantToHHMM(t),
      additional: showDayLabel
        ? `${t.toLocaleString('en-US', { month: 'short' })} ${t.day}${isDifferentYear ? `, ${t.year}` : ''}`
        : null,
      additionalDifferentYear: isDifferentYear,
    })
    epoch = t.toInstant().epochMilliseconds;
  }

  return hours;
}
