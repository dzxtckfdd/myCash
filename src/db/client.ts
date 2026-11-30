import * as SQLite from 'expo-sqlite';
import { DEFAULT_CATEGORIES, SCHEMA_SQL } from '@/src/db/schema';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  if (!initPromise) {
    initPromise = initDatabase();
  }
  dbInstance = await initPromise;
  return dbInstance;
}

async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('mycash.db');
  await db.execAsync(SCHEMA_SQL);

  // Seed default categories if empty
  const countRow = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM categories'
  );
  if (!countRow || countRow.count === 0) {
    await db.withTransactionAsync(async () => {
      for (const cat of DEFAULT_CATEGORIES) {
        await db.runAsync(
          `INSERT INTO categories (name, i18n_key, type, icon, color, is_default, sort_order)
           VALUES (?, ?, ?, ?, ?, 1, ?)`,
          cat.name,
          cat.i18nKey,
          cat.type,
          cat.icon,
          cat.color,
          cat.sortOrder
        );
      }
    });
  }

  // Default settings: BYN currency, Russian language (switchable to be/ru/en)
  await db.runAsync(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('currency', 'BYN')`
  );
  await db.runAsync(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('language', 'ru')`
  );
  await db.runAsync(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('theme', 'system')`
  );

  // Seed demo transactions once on first launch
  const demoSeeded = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM settings WHERE key = 'demo_seeded'`
  );
  if (!demoSeeded) {
    await insertDemoTransactions(db);
    await db.runAsync(
      `INSERT OR REPLACE INTO settings (key, value) VALUES ('demo_seeded', '1')`
    );
  }

  return db;
}

export async function insertDemoTransactions(db: SQLite.SQLiteDatabase): Promise<void> {
  const categories = await db.getAllAsync<{ id: number; i18n_key: string | null }>(
    'SELECT id, i18n_key FROM categories'
  );
  const byKey = new Map<string, number>();
  for (const c of categories) {
    if (c.i18n_key) {
      byKey.set(c.i18n_key, c.id);
    }
  }

  const now = new Date();
  const daysAgo = (days: number, hour = 14): string => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };

  const samples: Array<{
    key: string;
    type: 'expense' | 'income';
    amountMinor: number;
    days: number;
    note: string;
  }> = [
    // Current month & recent days (amounts in BYN kopecks)
    { key: 'cat_salary', type: 'income', amountMinor: 285000, days: 12, note: 'Аванс / зарплата' },
    { key: 'cat_freelance', type: 'income', amountMinor: 64000, days: 5, note: 'UI-дизайн лендинга' },
    { key: 'cat_cashback', type: 'income', amountMinor: 4250, days: 2, note: 'Кэшбэк по карте' },
    { key: 'cat_groceries', type: 'expense', amountMinor: 7840, days: 0, note: 'Евроопт' },
    { key: 'cat_cafe', type: 'expense', amountMinor: 2450, days: 0, note: 'Кофе и круассан' },
    { key: 'cat_transport', type: 'expense', amountMinor: 1600, days: 1, note: 'Проездной / такси' },
    { key: 'cat_groceries', type: 'expense', amountMinor: 11230, days: 2, note: 'Продукты на неделю' },
    { key: 'cat_entertainment', type: 'expense', amountMinor: 4800, days: 3, note: 'Кино' },
    { key: 'cat_housing', type: 'expense', amountMinor: 18500, days: 4, note: 'Коммунальные услуги' },
    { key: 'cat_telecom', type: 'expense', amountMinor: 3900, days: 6, note: 'МТС + домашний интернет' },
    { key: 'cat_health', type: 'expense', amountMinor: 6720, days: 7, note: 'Аптека' },
    { key: 'cat_shopping', type: 'expense', amountMinor: 14900, days: 9, note: 'Кроссовки' },
    { key: 'cat_cafe', type: 'expense', amountMinor: 5200, days: 11, note: 'Ужин с друзьями' },
    { key: 'cat_groceries', type: 'expense', amountMinor: 9150, days: 14, note: 'Санта' },

    // Previous month & earlier for period filtering / year chart
    { key: 'cat_salary', type: 'income', amountMinor: 280000, days: 35, note: 'Зарплата' },
    { key: 'cat_gifts', type: 'income', amountMinor: 20000, days: 42, note: 'Подарок' },
    { key: 'cat_housing', type: 'expense', amountMinor: 17900, days: 34, note: 'Коммунальные' },
    { key: 'cat_groceries', type: 'expense', amountMinor: 31500, days: 38, note: 'Продукты' },
    { key: 'cat_transport', type: 'expense', amountMinor: 8400, days: 45, note: 'Топливо' },
    { key: 'cat_shopping', type: 'expense', amountMinor: 22000, days: 62, note: 'Одежда' },
    { key: 'cat_salary', type: 'income', amountMinor: 275000, days: 66, note: 'Зарплата' },
  ];

  const created = now.toISOString();
  await db.withTransactionAsync(async () => {
    for (const item of samples) {
      const catId = byKey.get(item.key);
      if (!catId) continue;
      const occurredAt = daysAgo(item.days);
      await db.runAsync(
        `INSERT INTO transactions (amount_minor, type, category_id, occurred_at, note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        item.amountMinor,
        item.type,
        catId,
        occurredAt,
        item.note,
        created,
        created
      );
    }
  });
}
