import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PeriodSelector } from '@/src/components/PeriodSelector';
import { TransactionRow } from '@/src/components/TransactionRow';
import { useApp } from '@/src/context/AppContext';
import { useAppPalette } from '@/src/theme/palette';
import { Category, Transaction, TransactionType } from '@/src/types/models';
import { formatDayHeader, formatMoney, toDateKey } from '@/src/utils/formatters';

type TypeFilter = 'all' | TransactionType;

interface DaySection {
  title: string;
  dayNetMinor: number;
  data: Transaction[];
}

export default function HistoryScreen() {
  const { periodTransactions, categories, currency, language, categoryName, t } =
    useApp();
  const palette = useAppPalette();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<number, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const visibleCategories = useMemo(() => {
    if (typeFilter === 'all') return categories;
    return categories.filter((c) => c.type === typeFilter);
  }, [categories, typeFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return periodTransactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (selectedCategoryId !== null && tx.categoryId !== selectedCategoryId) {
        return false;
      }
      if (q.length > 0) {
        const cat = categoryMap.get(tx.categoryId);
        const catText = cat ? categoryName(cat).toLowerCase() : '';
        const noteText = tx.note.toLowerCase();
        if (!catText.includes(q) && !noteText.includes(q)) return false;
      }
      return true;
    });
  }, [periodTransactions, typeFilter, selectedCategoryId, search, categoryMap, categoryName]);

  const sections = useMemo<DaySection[]>(() => {
    const groups = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const key = toDateKey(new Date(tx.occurredAt));
      const list = groups.get(key) ?? [];
      list.push(tx);
      groups.set(key, list);
    }

    const result: DaySection[] = [];
    for (const [, list] of groups.entries()) {
      const first = list[0];
      let net = 0;
      for (const tx of list) {
        net += tx.type === 'income' ? tx.amountMinor : -tx.amountMinor;
      }
      result.push({
        title: formatDayHeader(
          first.occurredAt,
          language,
          t('today'),
          t('yesterday')
        ),
        dayNetMinor: net,
        data: list,
      });
    }
    return result;
  }, [filtered, language, t]);

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <PeriodSelector />

            {/* Search */}
            <View
              style={[
                styles.searchBox,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}>
              <Ionicons name="search-outline" size={18} color={palette.textSecondary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t('search_placeholder')}
                placeholderTextColor={palette.textSecondary}
                style={[styles.searchInput, { color: palette.text }]}
                clearButtonMode="while-editing"
              />
            </View>

            {/* Type filter */}
            <View style={styles.typeRow}>
              {(['all', 'expense', 'income'] as TypeFilter[]).map((tp) => {
                const active = typeFilter === tp;
                const label =
                  tp === 'all'
                    ? t('all')
                    : tp === 'expense'
                      ? t('expense')
                      : t('income');
                return (
                  <Pressable
                    key={tp}
                    onPress={() => {
                      setTypeFilter(tp);
                      setSelectedCategoryId(null);
                    }}
                    style={[
                      styles.typeBtn,
                      {
                        backgroundColor: active ? palette.primary : palette.card,
                        borderColor: active ? palette.primary : palette.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.typeText,
                        { color: active ? '#FFFFFF' : palette.textSecondary },
                      ]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Category chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catChips}>
              <Pressable
                onPress={() => setSelectedCategoryId(null)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor:
                      selectedCategoryId === null ? palette.text : palette.card,
                    borderColor: palette.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.catChipText,
                    {
                      color:
                        selectedCategoryId === null
                          ? palette.background
                          : palette.textSecondary,
                    },
                  ]}>
                  {t('all_categories')}
                </Text>
              </Pressable>

              {visibleCategories.map((cat) => {
                const active = selectedCategoryId === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() =>
                      setSelectedCategoryId(active ? null : cat.id)
                    }
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? cat.color : palette.card,
                        borderColor: active ? cat.color : palette.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.catChipText,
                        { color: active ? '#FFFFFF' : palette.textSecondary },
                      ]}>
                      {categoryName(cat)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
              {section.title}
            </Text>
            <Text
              style={[
                styles.sectionNet,
                {
                  color:
                    section.dayNetMinor >= 0
                      ? palette.income
                      : palette.textSecondary,
                },
              ]}>
              {formatMoney(section.dayNetMinor, currency, { signed: true })}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemWrap}>
            <TransactionRow
              transaction={item}
              category={categoryMap.get(item.categoryId)}
              showDate={false}
              onPress={() =>
                router.push({
                  pathname: '/transaction-modal',
                  params: { id: String(item.id) },
                })
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}>
            <Ionicons
              name="document-text-outline"
              size={36}
              color={palette.textSecondary}
            />
            <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
              {t('no_data')}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    gap: 12,
    marginBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  typeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  catChips: {
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  sectionNet: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  itemWrap: {
    marginBottom: 8,
  },
  emptyCard: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 36,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
