import {
  Category,
  CategoryAggregate,
  LanguageCode,
  PeriodPreset,
  PeriodRange,
  SummaryStats,
  TimeBucket,
  Transaction,
  TransactionType,
} from '@/src/types/models';

export function computeSummary(transactions: Transaction[]): SummaryStats {
  let incomeMinor = 0;
  let expenseMinor = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      incomeMinor += tx.amountMinor;
    } else {
      expenseMinor += tx.amountMinor;
    }
  }

  return {
    incomeMinor,
    expenseMinor,
    balanceMinor: incomeMinor - expenseMinor,
  };
}

export function aggregateByCategory(
  transactions: Transaction[],
  categories: Category[],
  type: TransactionType
): CategoryAggregate[] {
  const categoryMap = new Map<number, Category>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat);
  }

  const totals = new Map<number, { totalMinor: number; count: number }>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== type) continue;
    grandTotal += tx.amountMinor;
    const prev = totals.get(tx.categoryId) ?? { totalMinor: 0, count: 0 };
    totals.set(tx.categoryId, {
      totalMinor: prev.totalMinor + tx.amountMinor,
      count: prev.count + 1,
    });
  }

  const result: CategoryAggregate[] = [];
  for (const [categoryId, stats] of totals.entries()) {
    const category = categoryMap.get(categoryId);
    if (!category) continue;
    result.push({
      category,
      totalMinor: stats.totalMinor,
      percentage: grandTotal > 0 ? (stats.totalMinor / grandTotal) * 100 : 0,
      count: stats.count,
    });
  }

  result.sort((a, b) => b.totalMinor - a.totalMinor);
  return result;
}

const LOCALE_MAP: Record<LanguageCode, string> = {
  be: 'be-BY',
  ru: 'ru-RU',
  en: 'en-US',
};

export function aggregateTimeSeries(
  transactions: Transaction[],
  range: PeriodRange,
  preset: PeriodPreset,
  lang: LanguageCode
): TimeBucket[] {
  const locale = LOCALE_MAP[lang];
  const buckets: TimeBucket[] = [];
  const bucketMap = new Map<string, TimeBucket>();

  const diffDays = Math.ceil(
    (range.end.getTime() - range.start.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (preset === 'day') {
    const labels = ['00–06', '06–12', '12–18', '18–24'];
    for (let i = 0; i < 4; i++) {
      const key = String(i);
      const b: TimeBucket = { key, label: labels[i], incomeMinor: 0, expenseMinor: 0 };
      buckets.push(b);
      bucketMap.set(key, b);
    }
    for (const tx of transactions) {
      const hour = new Date(tx.occurredAt).getHours();
      const idx = Math.min(3, Math.floor(hour / 6));
      const b = bucketMap.get(String(idx));
      if (!b) continue;
      if (tx.type === 'income') b.incomeMinor += tx.amountMinor;
      else b.expenseMinor += tx.amountMinor;
    }
    return buckets;
  }

  if (preset === 'year' || (preset === 'custom' && diffDays > 62)) {
    const cursor = new Date(range.start.getFullYear(), range.start.getMonth(), 1);
    const endMonth = new Date(range.end.getFullYear(), range.end.getMonth(), 1);
    while (cursor <= endMonth) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
      const shortMonth = cursor.toLocaleDateString(locale, { month: 'short' }).replace('.', '');
      const b: TimeBucket = {
        key,
        label: shortMonth.slice(0, 3),
        incomeMinor: 0,
        expenseMinor: 0,
      };
      buckets.push(b);
      bucketMap.set(key, b);
      cursor.setMonth(cursor.getMonth() + 1);
    }
    for (const tx of transactions) {
      const d = new Date(tx.occurredAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const b = bucketMap.get(key);
      if (!b) continue;
      if (tx.type === 'income') b.incomeMinor += tx.amountMinor;
      else b.expenseMinor += tx.amountMinor;
    }
    return buckets;
  }

  // Daily buckets for week, month, or short custom ranges
  const cursor = new Date(range.start);
  cursor.setHours(0, 0, 0, 0);
  const endDay = new Date(range.end);
  endDay.setHours(0, 0, 0, 0);

  while (cursor <= endDay) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(
      cursor.getDate()
    ).padStart(2, '0')}`;
    const label =
      preset === 'week'
        ? cursor.toLocaleDateString(locale, { weekday: 'short' }).slice(0, 2)
        : String(cursor.getDate());
    const b: TimeBucket = { key, label, incomeMinor: 0, expenseMinor: 0 };
    buckets.push(b);
    bucketMap.set(key, b);
    cursor.setDate(cursor.getDate() + 1);
  }

  for (const tx of transactions) {
    const d = new Date(tx.occurredAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const b = bucketMap.get(key);
    if (!b) continue;
    if (tx.type === 'income') b.incomeMinor += tx.amountMinor;
    else b.expenseMinor += tx.amountMinor;
  }

  return buckets;
}
