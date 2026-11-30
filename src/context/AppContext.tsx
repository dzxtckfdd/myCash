import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAllTransactions,
  createCategory,
  createTransaction,
  deleteCategory,
  deleteTransaction,
  getAllCategories,
  getAllTransactions,
  getSettings,
  seedDemoData,
  setSetting,
  updateTransaction,
} from '@/src/db/repository';
import { getCategoryLabel, translate, TranslationKey } from '@/src/i18n/translations';
import {
  Category,
  CategoryInput,
  CurrencyCode,
  LanguageCode,
  PeriodPreset,
  PeriodRange,
  ThemePreference,
  Transaction,
  TransactionInput,
} from '@/src/types/models';
import { getPeriodRange, shiftPeriod } from '@/src/utils/periods';

interface AppContextValue {
  ready: boolean;
  categories: Category[];
  allTransactions: Transaction[];
  periodTransactions: Transaction[];
  currency: CurrencyCode;
  language: LanguageCode;
  theme: ThemePreference;
  periodPreset: PeriodPreset;
  anchorDate: Date;
  customRange: PeriodRange;
  periodRange: PeriodRange;
  setCurrency: (currency: CurrencyCode) => Promise<void>;
  setLanguage: (language: LanguageCode) => Promise<void>;
  setTheme: (theme: ThemePreference) => Promise<void>;
  setPeriodPreset: (preset: PeriodPreset) => void;
  stepPeriod: (direction: -1 | 1) => void;
  setCustomRange: (range: PeriodRange) => void;
  addTransaction: (input: TransactionInput) => Promise<void>;
  editTransaction: (id: number, input: TransactionInput) => Promise<void>;
  removeTransaction: (id: number) => Promise<void>;
  addCategory: (input: CategoryInput) => Promise<Category>;
  removeCategory: (id: number) => Promise<void>;
  loadDemoData: () => Promise<void>;
  clearData: () => Promise<void>;
  t: (key: TranslationKey) => string;
  categoryName: (cat: Category) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>('BYN');
  const [language, setLanguageState] = useState<LanguageCode>('ru');
  const [theme, setThemeState] = useState<ThemePreference>('system');

  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [customRange, setCustomRange] = useState<PeriodRange>(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return { start, end };
  });

  const reloadAll = useCallback(async () => {
    const [cats, txs, settings] = await Promise.all([
      getAllCategories(),
      getAllTransactions(),
      getSettings(),
    ]);
    setCategories(cats);
    setAllTransactions(txs);
    setCurrencyState(settings.currency);
    setLanguageState(settings.language);
    setThemeState(settings.theme);
  }, []);

  useEffect(() => {
    reloadAll()
      .then(() => setReady(true))
      .catch((err) => {
        console.error('DB init error:', err);
        setReady(true);
      });
  }, [reloadAll]);

  const periodRange = useMemo(
    () => getPeriodRange(periodPreset, anchorDate, customRange),
    [periodPreset, anchorDate, customRange]
  );

  const periodTransactions = useMemo(() => {
    const startMs = periodRange.start.getTime();
    const endMs = periodRange.end.getTime();
    return allTransactions.filter((tx) => {
      const ms = new Date(tx.occurredAt).getTime();
      return ms >= startMs && ms <= endMs;
    });
  }, [allTransactions, periodRange]);

  const setCurrency = useCallback(async (next: CurrencyCode) => {
    setCurrencyState(next);
    await setSetting('currency', next);
  }, []);

  const setLanguage = useCallback(async (next: LanguageCode) => {
    setLanguageState(next);
    await setSetting('language', next);
  }, []);

  const setTheme = useCallback(async (next: ThemePreference) => {
    setThemeState(next);
    await setSetting('theme', next);
  }, []);

  const stepPeriod = useCallback(
    (direction: -1 | 1) => {
      setAnchorDate((prev) => shiftPeriod(periodPreset, prev, direction));
    },
    [periodPreset]
  );

  const addTransaction = useCallback(async (input: TransactionInput) => {
    const created = await createTransaction(input);
    setAllTransactions((prev) =>
      [created, ...prev].sort(
        (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
      )
    );
  }, []);

  const editTransaction = useCallback(async (id: number, input: TransactionInput) => {
    const updated = await updateTransaction(id, input);
    setAllTransactions((prev) =>
      prev
        .map((tx) => (tx.id === id ? updated : tx))
        .sort(
          (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
        )
    );
  }, []);

  const removeTransaction = useCallback(async (id: number) => {
    await deleteTransaction(id);
    setAllTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const addCategory = useCallback(async (input: CategoryInput) => {
    const created = await createCategory(input);
    setCategories((prev) => [...prev, created]);
    return created;
  }, []);

  const removeCategory = useCallback(async (id: number) => {
    await deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const loadDemoData = useCallback(async () => {
    await seedDemoData();
    const txs = await getAllTransactions();
    setAllTransactions(txs);
  }, []);

  const clearData = useCallback(async () => {
    await clearAllTransactions();
    setAllTransactions([]);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translate(language, key),
    [language]
  );

  const categoryName = useCallback(
    (cat: Category) => getCategoryLabel(cat, language),
    [language]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      categories,
      allTransactions,
      periodTransactions,
      currency,
      language,
      theme,
      periodPreset,
      anchorDate,
      customRange,
      periodRange,
      setCurrency,
      setLanguage,
      setTheme,
      setPeriodPreset,
      stepPeriod,
      setCustomRange,
      addTransaction,
      editTransaction,
      removeTransaction,
      addCategory,
      removeCategory,
      loadDemoData,
      clearData,
      t,
      categoryName,
    }),
    [
      ready,
      categories,
      allTransactions,
      periodTransactions,
      currency,
      language,
      theme,
      periodPreset,
      anchorDate,
      customRange,
      periodRange,
      setCurrency,
      setLanguage,
      setTheme,
      stepPeriod,
      addTransaction,
      editTransaction,
      removeTransaction,
      addCategory,
      removeCategory,
      loadDemoData,
      clearData,
      t,
      categoryName,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
