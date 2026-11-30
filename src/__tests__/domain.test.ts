/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';

import { getCategoryLabel, translate } from '../i18n/translations';
import { Category, Transaction } from '../types/models';
import {
  aggregateByCategory,
  aggregateTimeSeries,
  computeSummary,
} from '../utils/analytics';
import {
  buildTransactionsCsv,
  formatMoney,
  parseAmountInputToMinor,
} from '../utils/formatters';
import { getPeriodRange, shiftPeriod } from '../utils/periods';

const CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Продукты',
    i18nKey: 'cat_groceries',
    type: 'expense',
    icon: 'cart-outline',
    color: '#10B981',
    isDefault: true,
    sortOrder: 1,
  },
  {
    id: 2,
    name: 'Кафе',
    i18nKey: 'cat_cafe',
    type: 'expense',
    icon: 'cafe-outline',
    color: '#F59E0B',
    isDefault: true,
    sortOrder: 2,
  },
  {
    id: 3,
    name: 'Зарплата',
    i18nKey: 'cat_salary',
    type: 'income',
    icon: 'wallet-outline',
    color: '#16A34A',
    isDefault: true,
    sortOrder: 101,
  },
  {
    id: 4,
    name: 'Хобби',
    i18nKey: null,
    type: 'expense',
    icon: 'book-outline',
    color: '#3B82F6',
    isDefault: false,
    sortOrder: 10,
  },
];

const TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    amountMinor: 250000,
    type: 'income',
    categoryId: 3,
    occurredAt: '2026-11-10T10:00:00.000Z',
    note: 'Salary',
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 2,
    amountMinor: 7500,
    type: 'expense',
    categoryId: 1,
    occurredAt: '2026-11-11T12:00:00.000Z',
    note: 'Groceries, milk',
    createdAt: '2026-11-11T12:00:00.000Z',
    updatedAt: '2026-11-11T12:00:00.000Z',
  },
  {
    id: 3,
    amountMinor: 2500,
    type: 'expense',
    categoryId: 2,
    occurredAt: '2026-11-11T15:00:00.000Z',
    note: 'Coffee',
    createdAt: '2026-11-11T15:00:00.000Z',
    updatedAt: '2026-11-11T15:00:00.000Z',
  },
];

test('getPeriodRange calculates Monday-based week and month bounds', () => {
  // 2026-11-29 is Sunday
  const anchor = new Date(2026, 10, 29, 14, 0, 0);
  const week = getPeriodRange('week', anchor);
  assert.equal(week.start.getDay(), 1); // Monday
  assert.equal(week.start.getDate(), 23);
  assert.equal(week.end.getDate(), 29);

  const month = getPeriodRange('month', anchor);
  assert.equal(month.start.getDate(), 1);
  assert.equal(month.end.getDate(), 30);

  // Custom range auto-orders swapped dates
  const custom = getPeriodRange('custom', anchor, {
    start: new Date(2026, 10, 20),
    end: new Date(2026, 10, 5),
  });
  assert.equal(custom.start.getDate(), 5);
  assert.equal(custom.end.getDate(), 20);
});

test('shiftPeriod moves anchor date forward and backward', () => {
  const anchor = new Date(2026, 10, 15);
  const prevMonth = shiftPeriod('month', anchor, -1);
  assert.equal(prevMonth.getMonth(), 9);
  const nextYear = shiftPeriod('year', anchor, 1);
  assert.equal(nextYear.getFullYear(), 2027);
});

test('computeSummary and aggregateByCategory compute exact minor totals', () => {
  const summary = computeSummary(TRANSACTIONS);
  assert.equal(summary.incomeMinor, 250000);
  assert.equal(summary.expenseMinor, 10000);
  assert.equal(summary.balanceMinor, 240000);

  const byCat = aggregateByCategory(TRANSACTIONS, CATEGORIES, 'expense');
  assert.equal(byCat.length, 2);
  assert.equal(byCat[0].category.id, 1);
  assert.equal(byCat[0].percentage, 75);
  assert.equal(byCat[1].percentage, 25);
});

test('aggregateTimeSeries creates expected bucket counts', () => {
  const anchor = new Date(2026, 10, 11);
  const weekRange = getPeriodRange('week', anchor);
  const weekBuckets = aggregateTimeSeries(TRANSACTIONS, weekRange, 'week', 'ru');
  assert.equal(weekBuckets.length, 7);

  const yearRange = getPeriodRange('year', anchor);
  const yearBuckets = aggregateTimeSeries(TRANSACTIONS, yearRange, 'year', 'en');
  assert.equal(yearBuckets.length, 12);
});

test('formatMoney and parseAmountInputToMinor handle BYN, USD, EUR', () => {
  assert.ok(formatMoney(12345, 'BYN').endsWith('Br'));
  assert.ok(formatMoney(12345, 'USD').startsWith('$'));
  assert.ok(formatMoney(12345, 'EUR').startsWith('€'));
  assert.ok(formatMoney(-500, 'BYN').startsWith('−'));

  assert.equal(parseAmountInputToMinor('12,50'), 1250);
  assert.equal(parseAmountInputToMinor('1 200.5'), 120050);
  assert.equal(parseAmountInputToMinor('0'), null);
  assert.equal(parseAmountInputToMinor('-5'), null);
  assert.equal(parseAmountInputToMinor('abc'), null);
});

test('buildTransactionsCsv escapes commas and adds BOM', () => {
  const csv = buildTransactionsCsv(TRANSACTIONS, CATEGORIES, 'BYN', (c) =>
    getCategoryLabel(c, 'en')
  );
  assert.ok(csv.startsWith('\uFEFFID,Date,Type,Category,Amount,Currency,Note'));
  assert.ok(csv.includes('"Groceries, milk"'));
  assert.ok(csv.includes('BYN'));
});

test('i18n supports be, ru, and en including default and custom categories', () => {
  assert.equal(translate('be', 'tab_analytics'), 'Аналітыка');
  assert.equal(translate('ru', 'tab_analytics'), 'Аналитика');
  assert.equal(translate('en', 'tab_analytics'), 'Analytics');

  assert.equal(getCategoryLabel(CATEGORIES[0], 'be'), 'Прадукты');
  assert.equal(getCategoryLabel(CATEGORIES[0], 'en'), 'Groceries');
  assert.equal(getCategoryLabel(CATEGORIES[3], 'en'), 'Хобби');
});
