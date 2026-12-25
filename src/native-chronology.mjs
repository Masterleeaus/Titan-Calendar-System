// Native chronology v1. Year 1 starts at offset zero; year 0 precedes it.
// BigInt keeps canonical arithmetic independent of Gregorian adapter limits.
export const YEAR_DAYS = 364n;
export function fromNativeOffset(offset) {
  if (typeof offset !== 'bigint') throw new TypeError('Expected bigint offset');
  const within = ((offset % YEAR_DAYS) + YEAR_DAYS) % YEAR_DAYS;
  return {year: (offset - within) / YEAR_DAYS + 1n,
    month: Number(within / 28n) + 1, day: Number(within % 28n) + 1};
}
export function toNativeOffset({year, month, day}) {
  if (typeof year !== 'bigint' || !Number.isInteger(month) || month < 1 || month > 13 ||
      !Number.isInteger(day) || day < 1 || day > 28) throw new RangeError('Invalid Titan date');
  return (year - 1n) * YEAR_DAYS + BigInt((month - 1) * 28 + day - 1);
}
export function encodeNative(date) {
  toNativeOffset(date);
  return {calendar:'titan-364-v1', year:date.year.toString(), month:date.month, day:date.day};
}
export function decodeNative(record) {
  if (record?.calendar !== 'titan-364-v1' || typeof record.year !== 'string' ||
      !/^(0|-?[1-9][0-9]*)$/.test(record.year)) throw new RangeError('Invalid native record');
  const date = {year:BigInt(record.year), month:record.month, day:record.day};
  toNativeOffset(date);
  return date;
}
export function reflectOffset(offset) {
  if (typeof offset !== 'bigint') throw new TypeError('Expected bigint offset');
  return -offset;
}
