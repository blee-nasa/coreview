export const formatDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  const localCalendarDate = new Date(year, month - 1, day);
  return localCalendarDate.toLocaleDateString(undefined, { dateStyle: "medium" });
};

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

export const formatRelativeTime = (value: string, now = Date.now()) => {
  const seconds = (new Date(value).getTime() - now) / 1000;
  const [unit, unitSeconds] = RELATIVE_UNITS.find(([, size]) => Math.abs(seconds) >= size) ?? RELATIVE_UNITS[RELATIVE_UNITS.length - 1];
  return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(Math.round(seconds / unitSeconds), unit);
};
