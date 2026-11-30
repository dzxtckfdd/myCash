import { Category, CurrencyCode, LanguageCode, Transaction } from '@/src/types/models';

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  BYN: 'Br',
  USD: '$',
  EUR: '€',
};

const LOCALE_MAP: Record<LanguageCode, string> = {
  be: 'be-BY',
  ru: 'ru-RU',
  en: 'en-US',
};

export function formatMoney(
  amountMinor: number,
  currency: CurrencyCode,
  options?: { signed?: boolean }
): string {
  const absVal = Math.abs(amountMinor) / 100;
  const formattedNumber = absVal.toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const sign =
    amountMinor < 0 ? '−' : options?.signed && amountMinor > 0 ? '+' : '';

  const symbol = CURRENCY_SYMBOL[currency];
  if (currency === 'BYN') {
    return `${sign}${formattedNumber} ${symbol}`;
  }
  return `${sign}${symbol}${formattedNumber}`;
}

export function parseAmountInputToMinor(raw: string): number | null {
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  return Math.round(value * 100);
}

export function formatMinorForInput(amountMinor: number): string {
  return (amountMinor / 100).toFixed(2);
}

export function formatDayHeader(
  isoDate: string,
  lang: LanguageCode,
  todayLabel: string,
  yesterdayLabel: string
): string {
  const date = new Date(isoDate);
  const now = new Date();
  const todayKey = toDateKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDateKey(yesterday);
  const key = toDateKey(date);

  if (key === todayKey) return todayLabel;
  if (key === yesterdayKey) return yesterdayLabel;

  return date.toLocaleDateString(LOCALE_MAP[lang], {
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

function escapeCsvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  categories: Category[],
  currency: CurrencyCode,
  resolveCategoryName: (cat: Category) => string
): string {
  const catMap = new Map<number, Category>();
  for (const c of categories) catMap.set(c.id, c);

  const header = ['ID', 'Date', 'Type', 'Category', 'Amount', 'Currency', 'Note'].join(',');
  const rows = transactions.map((tx) => {
    const cat = catMap.get(tx.categoryId);
    const catName = cat ? resolveCategoryName(cat) : String(tx.categoryId);
    const amount = (tx.amountMinor / 100).toFixed(2);
    return [
      String(tx.id),
      tx.occurredAt,
      tx.type,
      escapeCsvField(catName),
      amount,
      currency,
      escapeCsvField(tx.note),
    ].join(',');
  });

  // UTF-8 BOM for proper Cyrillic display in Excel
  return '\uFEFF' + [header, ...rows].join('\n');
}
