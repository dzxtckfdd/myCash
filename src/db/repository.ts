import { getDatabase, insertDemoTransactions } from '@/src/db/client';
import {
  Category,
  CategoryInput,
  CurrencyCode,
  LanguageCode,
  ThemePreference,
  Transaction,
  TransactionInput,
  TransactionType,
} from '@/src/types/models';

interface CategoryRow {
  id: number;
  name: string;
  i18n_key: string | null;
  type: TransactionType;
  icon: string;
  color: string;
  is_default: number;
  sort_order: number;
}

interface TransactionRow {
  id: number;
  amount_minor: number;
  type: TransactionType;
  category_id: number;
  occurred_at: string;
  note: string;
  created_at: string;
  updated_at: string;
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    i18nKey: row.i18n_key,
    type: row.type,
    icon: row.icon,
    color: row.color,
    isDefault: row.is_default === 1,
    sortOrder: row.sort_order,
  };
}

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    amountMinor: row.amount_minor,
    type: row.type,
    categoryId: row.category_id,
    occurredAt: row.occurred_at,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllCategories(): Promise<Category[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<CategoryRow>(
    'SELECT * FROM categories ORDER BY sort_order ASC, id ASC'
  );
  return rows.map(mapCategory);
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const db = await getDatabase();
  const maxOrderRow = await db.getFirstAsync<{ maxOrder: number | null }>(
    'SELECT MAX(sort_order) as maxOrder FROM categories WHERE type = ?',
    input.type
  );
  const nextOrder = (maxOrderRow?.maxOrder ?? (input.type === 'expense' ? 10 : 110)) + 1;

  const result = await db.runAsync(
    `INSERT INTO categories (name, i18n_key, type, icon, color, is_default, sort_order)
     VALUES (?, NULL, ?, ?, ?, 0, ?)`,
    input.name.trim(),
    input.type,
    input.icon,
    input.color,
    nextOrder
  );

  const created = await db.getFirstAsync<CategoryRow>(
    'SELECT * FROM categories WHERE id = ?',
    result.lastInsertRowId
  );
  if (!created) {
    throw new Error('Failed to load created category');
  }
  return mapCategory(created);
}

export async function deleteCategory(id: number): Promise<void> {
  const db = await getDatabase();
  const usage = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM transactions WHERE category_id = ?',
    id
  );
  if (usage && usage.count > 0) {
    throw new Error('CATEGORY_IN_USE');
  }
  await db.runAsync('DELETE FROM categories WHERE id = ? AND is_default = 0', id);
}

export async function getTransactionsByRange(
  startIso: string,
  endIso: string
): Promise<Transaction[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TransactionRow>(
    `SELECT * FROM transactions
     WHERE occurred_at >= ? AND occurred_at <= ?
     ORDER BY occurred_at DESC, id DESC`,
    startIso,
    endIso
  );
  return rows.map(mapTransaction);
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TransactionRow>(
    'SELECT * FROM transactions ORDER BY occurred_at DESC, id DESC'
  );
  return rows.map(mapTransaction);
}

export async function getTransactionById(id: number): Promise<Transaction | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<TransactionRow>(
    'SELECT * FROM transactions WHERE id = ?',
    id
  );
  return row ? mapTransaction(row) : null;
}

export async function createTransaction(input: TransactionInput): Promise<Transaction> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO transactions (amount_minor, type, category_id, occurred_at, note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    Math.round(input.amountMinor),
    input.type,
    input.categoryId,
    input.occurredAt,
    input.note.trim(),
    now,
    now
  );
  const created = await db.getFirstAsync<TransactionRow>(
    'SELECT * FROM transactions WHERE id = ?',
    result.lastInsertRowId
  );
  if (!created) {
    throw new Error('Failed to load created transaction');
  }
  return mapTransaction(created);
}

export async function updateTransaction(
  id: number,
  input: TransactionInput
): Promise<Transaction> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE transactions
     SET amount_minor = ?, type = ?, category_id = ?, occurred_at = ?, note = ?, updated_at = ?
     WHERE id = ?`,
    Math.round(input.amountMinor),
    input.type,
    input.categoryId,
    input.occurredAt,
    input.note.trim(),
    now,
    id
  );
  const updated = await db.getFirstAsync<TransactionRow>(
    'SELECT * FROM transactions WHERE id = ?',
    id
  );
  if (!updated) {
    throw new Error('Transaction not found');
  }
  return mapTransaction(updated);
}

export async function deleteTransaction(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
}

export async function getSettings(): Promise<{
  currency: CurrencyCode;
  language: LanguageCode;
  theme: ThemePreference;
}> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN ('currency', 'language', 'theme')`
  );
  let currency: CurrencyCode = 'BYN';
  let language: LanguageCode = 'ru';
  let theme: ThemePreference = 'system';
  for (const row of rows) {
    if (row.key === 'currency' && (row.value === 'BYN' || row.value === 'USD' || row.value === 'EUR')) {
      currency = row.value;
    }
    if (row.key === 'language' && (row.value === 'be' || row.value === 'ru' || row.value === 'en')) {
      language = row.value;
    }
    if (
      row.key === 'theme' &&
      (row.value === 'system' ||
        row.value === 'light' ||
        row.value === 'dark' ||
        row.value === 'emerald' ||
        row.value === 'rose' ||
        row.value === 'ocean' ||
        row.value === 'sunset' ||
        row.value === 'lavender')
    ) {
      theme = row.value;
    }
  }
  return { currency, language, theme };
}

export async function setSetting(
  key: 'currency' | 'language' | 'theme',
  value: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    key,
    value
  );
}

export async function seedDemoData(): Promise<void> {
  const db = await getDatabase();
  await insertDemoTransactions(db);
}

export async function clearAllTransactions(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM transactions');
}
