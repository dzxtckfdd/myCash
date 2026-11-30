import { LanguageCode, PeriodPreset, PeriodRange } from '@/src/types/models';

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Returns Monday-based start of week.
 */
export function startOfWeek(date: Date): Date {
  const d = startOfDay(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getPeriodRange(
  preset: PeriodPreset,
  anchorDate: Date,
  customRange?: PeriodRange
): PeriodRange {
  if (preset === 'custom' && customRange) {
    const start = startOfDay(customRange.start);
    const end = endOfDay(customRange.end);
    return start <= end ? { start, end } : { start: startOfDay(customRange.end), end: endOfDay(customRange.start) };
  }

  switch (preset) {
    case 'day': {
      return { start: startOfDay(anchorDate), end: endOfDay(anchorDate) };
    }
    case 'week': {
      const start = startOfWeek(anchorDate);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return { start, end: endOfDay(end) };
    }
    case 'month': {
      const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1, 0, 0, 0, 0);
      const end = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 0, 23, 59, 59, 999);
      return { start, end };
    }
    case 'year': {
      const start = new Date(anchorDate.getFullYear(), 0, 1, 0, 0, 0, 0);
      const end = new Date(anchorDate.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { start, end };
    }
    default: {
      const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1, 0, 0, 0, 0);
      const end = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 0, 23, 59, 59, 999);
      return { start, end };
    }
  }
}

export function shiftPeriod(
  preset: PeriodPreset,
  anchorDate: Date,
  direction: -1 | 1
): Date {
  const next = new Date(anchorDate);
  switch (preset) {
    case 'day':
      next.setDate(next.getDate() + direction);
      return next;
    case 'week':
      next.setDate(next.getDate() + 7 * direction);
      return next;
    case 'month':
      next.setMonth(next.getMonth() + direction);
      return next;
    case 'year':
      next.setFullYear(next.getFullYear() + direction);
      return next;
    default:
      return next;
  }
}

const LOCALE_MAP: Record<LanguageCode, string> = {
  be: 'be-BY',
  ru: 'ru-RU',
  en: 'en-US',
};

export function formatPeriodLabel(
  preset: PeriodPreset,
  range: PeriodRange,
  lang: LanguageCode
): string {
  const locale = LOCALE_MAP[lang];
  if (preset === 'day') {
    return range.start.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  if (preset === 'week' || preset === 'custom') {
    const startStr = range.start.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
    });
    const endStr = range.end.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
    });
    return `${startStr} – ${endStr}`;
  }
  if (preset === 'month') {
    const str = range.start.toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric',
    });
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  return String(range.start.getFullYear());
}
