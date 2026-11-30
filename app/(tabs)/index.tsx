import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PeriodSelector } from '@/src/components/PeriodSelector';
import { TransactionRow } from '@/src/components/TransactionRow';
import { useApp } from '@/src/context/AppContext';
import { useAppPalette } from '@/src/theme/palette';
import { Category } from '@/src/types/models';
import { computeSummary } from '@/src/utils/analytics';
import { formatMoney } from '@/src/utils/formatters';

export default function HomeScreen() {
  const { ready, periodTransactions, categories, currency, t } = useApp();
  const palette = useAppPalette();

  const categoryMap = useMemo(() => {
    const map = new Map<number, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const summary = useMemo(
    () => computeSummary(periodTransactions),
    [periodTransactions]
  );

  const recent = useMemo(() => periodTransactions.slice(0, 10), [periodTransactions]);

  if (!ready) {
    return (
      <View style={[styles.centered, { backgroundColor: palette.background }]}>
        <ActivityIndicator size="large" color={palette.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <PeriodSelector />

        {/* Summary Card */}
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}>
          <Text style={[styles.balanceLabel, { color: palette.textSecondary }]}>
            {t('balance')}
          </Text>
          <Text style={[styles.balanceValue, { color: palette.text }]}>
            {formatMoney(summary.balanceMinor, currency, { signed: summary.balanceMinor < 0 })}
          </Text>

          <View style={[styles.divider, { backgroundColor: palette.border }]} />

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statHeader}>
                <View style={[styles.dot, { backgroundColor: palette.income }]} />
                <Text style={[styles.statLabel, { color: palette.textSecondary }]}>
                  {t('income')}
                </Text>
              </View>
              <Text style={[styles.statValue, { color: palette.income }]}>
                {formatMoney(summary.incomeMinor, currency)}
              </Text>
            </View>

            <View style={[styles.vertDivider, { backgroundColor: palette.border }]} />

            <View style={styles.statBox}>
              <View style={styles.statHeader}>
                <View style={[styles.dot, { backgroundColor: palette.expense }]} />
                <Text style={[styles.statLabel, { color: palette.textSecondary }]}>
                  {t('expense')}
                </Text>
              </View>
              <Text style={[styles.statValue, { color: palette.expense }]}>
                {formatMoney(summary.expenseMinor, currency)}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            {t('recent_transactions')}
          </Text>
          {periodTransactions.length > 0 && (
            <Pressable onPress={() => router.push('/(tabs)/history')}>
              <Text style={[styles.seeAll, { color: palette.primary }]}>
                {t('see_all')}
              </Text>
            </Pressable>
          )}
        </View>

        {recent.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}>
            <Ionicons
              name="receipt-outline"
              size={36}
              color={palette.textSecondary}
            />
            <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
              {t('no_data')}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {recent.map((tx) => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                category={categoryMap.get(tx.categoryId)}
                onPress={() =>
                  router.push({
                    pathname: '/transaction-modal',
                    params: { id: String(tx.id) },
                  })
                }
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <Pressable
        onPress={() => router.push('/transaction-modal')}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: palette.primary,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}>
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 96,
    gap: 16,
  },
  summaryCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 8,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    gap: 4,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  vertDivider: {
    width: 1,
    height: 34,
    marginHorizontal: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    gap: 8,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
});
