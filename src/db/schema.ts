import { TransactionType } from '@/src/types/models';

export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  i18n_key TEXT,
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  category_id INTEGER NOT NULL,
  occurred_at TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_transactions_occurred_at ON transactions(occurred_at);
CREATE INDEX IF NOT EXISTS idx_transactions_type_category ON transactions(type, category_id);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

export interface DefaultCategorySeed {
  name: string;
  i18nKey: string;
  type: TransactionType;
  icon: string;
  color: string;
  sortOrder: number;
}

export const DEFAULT_CATEGORIES: DefaultCategorySeed[] = [
  // Expenses
  { name: 'Продукты', i18nKey: 'cat_groceries', type: 'expense', icon: 'cart-outline', color: '#10B981', sortOrder: 1 },
  { name: 'Кафе и рестораны', i18nKey: 'cat_cafe', type: 'expense', icon: 'cafe-outline', color: '#F59E0B', sortOrder: 2 },
  { name: 'Транспорт', i18nKey: 'cat_transport', type: 'expense', icon: 'bus-outline', color: '#3B82F6', sortOrder: 3 },
  { name: 'Жильё и ЖКУ', i18nKey: 'cat_housing', type: 'expense', icon: 'home-outline', color: '#8B5CF6', sortOrder: 4 },
  { name: 'Здоровье', i18nKey: 'cat_health', type: 'expense', icon: 'heart-outline', color: '#EF4444', sortOrder: 5 },
  { name: 'Покупки', i18nKey: 'cat_shopping', type: 'expense', icon: 'bag-handle-outline', color: '#EC4899', sortOrder: 6 },
  { name: 'Развлечения', i18nKey: 'cat_entertainment', type: 'expense', icon: 'game-controller-outline', color: '#06B6D4', sortOrder: 7 },
  { name: 'Связь и интернет', i18nKey: 'cat_telecom', type: 'expense', icon: 'wifi-outline', color: '#6366F1', sortOrder: 8 },
  { name: 'Другое', i18nKey: 'cat_other_expense', type: 'expense', icon: 'ellipsis-horizontal-circle-outline', color: '#64748B', sortOrder: 9 },

  // Income
  { name: 'Зарплата', i18nKey: 'cat_salary', type: 'income', icon: 'wallet-outline', color: '#16A34A', sortOrder: 101 },
  { name: 'Фриланс', i18nKey: 'cat_freelance', type: 'income', icon: 'laptop-outline', color: '#0EA5E9', sortOrder: 102 },
  { name: 'Подарки', i18nKey: 'cat_gifts', type: 'income', icon: 'gift-outline', color: '#F97316', sortOrder: 103 },
  { name: 'Кэшбэк и проценты', i18nKey: 'cat_cashback', type: 'income', icon: 'sparkles-outline', color: '#A855F7', sortOrder: 104 },
  { name: 'Другое', i18nKey: 'cat_other_income', type: 'income', icon: 'add-circle-outline', color: '#64748B', sortOrder: 105 },
];
