const MILLISECONDS_PER_HOUR = 3600000;

export function elapsedHoursSince(createdAt, nowText) {
  const createdAtMillis = new Date(createdAt).getTime();
  const nowMillis = new Date(nowText).getTime();

  if (Number.isNaN(createdAtMillis) || Number.isNaN(nowMillis)) {
    return Number.NaN;
  }

  return (nowMillis - createdAtMillis) / MILLISECONDS_PER_HOUR;
}