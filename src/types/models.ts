export type TransactionType = 'expense' | 'income';

export type PeriodPreset = 'day' | 'week' | 'month' | 'year' | 'custom';

export type CurrencyCode = 'BYN' | 'USD' | 'EUR';

export type LanguageCode = 'be' | 'ru' | 'en';

export type ThemePreference =
  | 'system'
  | 'light'
  | 'dark'
  | 'emerald'
  | 'rose'
  | 'ocean'
  | 'sunset'
  | 'lavender';

export interface Category {
  id: number;
  name: string;
  i18nKey: string | null;
  type: TransactionType;
  icon: string;
  color: string;
  isDefault: boolean;
  sortOrder: number;
}

export interface Transaction {
  id: number;
  amountMinor: number;
  type: TransactionType;
  categoryId: number;
  occurredAt: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionInput {
  amountMinor: number;
  type: TransactionType;
  categoryId: number;
  occurredAt: string;
  note: string;
}

export interface CategoryInput {
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface PeriodRange {
  start: Date;
  end: Date;
}

export interface SummaryStats {
  incomeMinor: number;
  expenseMinor: number;
  balanceMinor: number;
}

export interface CategoryAggregate {
  category: Category;
  totalMinor: number;
  percentage: number;
  count: number;
}

export interface TimeBucket {
  key: string;
  label: string;
  incomeMinor: number;
  expenseMinor: number;
}
