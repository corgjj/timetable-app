/** "13:35" → "1:35PM" (matches the app's compact style). */
export function formatTime(hhmm: string): string {
  const [hStr, mStr = '00'] = hhmm.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr.padStart(2, '0')}${suffix}`;
}

export function formatRange(start: string, end: string): string {
  return `${formatTime(start)} - ${formatTime(end)}`;
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function isValidTime(v: unknown): v is string {
  return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}
