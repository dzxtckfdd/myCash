import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BarChart } from '@/src/components/BarChart';
import { DonutChart } from '@/src/components/DonutChart';
import { PeriodSelector } from '@/src/components/PeriodSelector';
import { useApp } from '@/src/context/AppContext';
import { useAppPalette } from '@/src/theme/palette';
import { TransactionType } from '@/src/types/models';
import {
  aggregateByCategory,
  aggregateTimeSeries,
  computeSummary,
} from '@/src/utils/analytics';
import { formatMoney } from '@/src/utils/formatters';

export default function AnalyticsScreen() {
  const {
    periodTransactions,
    categories,
    currency,
    language,
    periodPreset,
    periodRange,
    categoryName,
    t,
  } = useApp();
  const palette = useAppPalette();

  const [type, setType] = useState<TransactionType>('expense');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const summary = useMemo(
    () => computeSummary(periodTransactions),
    [periodTransactions]
  );

  const byCategory = useMemo(
    () => aggregateByCategory(periodTransactions, categories, type),
    [periodTransactions, categories, type]
  );

  const timeSeries = useMemo(
    () => aggregateTimeSeries(periodTransactions, periodRange, periodPreset, language),
    [periodTransactions, periodRange, periodPreset, language]
  );

  const totalForType =
    type === 'expense' ? summary.expenseMinor : summary.incomeMinor;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <PeriodSelector />

      {/* Expense / Income switch */}
      <View
        style={[
          styles.segment,
          { backgroundColor: palette.cardSecondary, borderColor: palette.border },
        ]}>
        {(['expense', 'income'] as TransactionType[]).map((tp) => {
          const active = type === tp;
          const activeColor = tp === 'expense' ? palette.expense : palette.income;
          return (
            <Pressable
              key={tp}
              onPress={() => {
                setType(tp);
                setSelectedCategoryId(null);
              }}
              style={[
                styles.segmentBtn,
                active && { backgroundColor: activeColor },
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  { color: active ? '#FFFFFF' : palette.textSecondary },
                ]}>
                {tp === 'expense' ? t('expense') : t('income')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Donut Chart Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {t('by_categories')}
        </Text>

        {byCategory.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name="pie-chart-outline"
              size={34}
              color={palette.textSecondary}
            />
            <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
              {t('no_chart_data')}
            </Text>
          </View>
        ) : (
          <>
            <DonutChart
              data={byCategory}
              totalMinor={totalForType}
              currency={currency}
              centerLabel={t('total')}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              resolveName={(item) => categoryName(item.category)}
            />

            <View style={styles.breakdownList}>
              {byCategory.map((item) => {
                const isSelected = selectedCategoryId === item.category.id;
                return (
                  <Pressable
                    key={item.category.id}
                    onPress={() =>
                      setSelectedCategoryId(isSelected ? null : item.category.id)
                    }
                    style={[
                      styles.breakdownRow,
                      isSelected && { backgroundColor: palette.cardSecondary },
                    ]}>
                    <View style={styles.breakdownTop}>
                      <View style={styles.catLeft}>
                        <View
                          style={[
                            styles.dot,
                            { backgroundColor: item.category.color },
                          ]}
                        />
                        <Text
                          style={[styles.catLabel, { color: palette.text }]}
                          numberOfLines={1}>
                          {categoryName(item.category)}
                        </Text>
                      </View>
                      <View style={styles.catRight}>
                        <Text style={[styles.catAmount, { color: palette.text }]}>
                          {formatMoney(item.totalMinor, currency)}
                        </Text>
                        <Text
                          style={[
                            styles.catPct,
                            { color: palette.textSecondary },
                          ]}>
                          {item.percentage.toFixed(1)}%
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.progressTrack,
                        { backgroundColor: palette.cardSecondary },
                      ]}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.max(2, Math.min(100, item.percentage))}%`,
                            backgroundColor: item.category.color,
                          },
                        ]}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </View>

      {/* Bar Chart Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {t('dynamics')}
        </Text>
        <BarChart buckets={timeSeries} type={type} currency={currency} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  breakdownList: {
    gap: 8,
    marginTop: 4,
  },
  breakdownRow: {
    padding: 8,
    borderRadius: 12,
    gap: 6,
  },
  breakdownTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  catLabel: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  catRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catAmount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  catPct: {
    fontSize: 12.5,
    fontWeight: '600',
    width: 44,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
});
