import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/src/context/AppContext';
import { useAppPalette } from '@/src/theme/palette';
import { Category, Transaction } from '@/src/types/models';
import { formatMoney } from '@/src/utils/formatters';

interface TransactionRowProps {
  transaction: Transaction;
  category?: Category;
  onPress?: () => void;
  showDate?: boolean;
}

export function TransactionRow({
  transaction,
  category,
  onPress,
  showDate = true,
}: TransactionRowProps) {
  const { currency, language, categoryName } = useApp();
  const palette = useAppPalette();

  const isIncome = transaction.type === 'income';
  const signedAmount = isIncome ? transaction.amountMinor : -transaction.amountMinor;
  const iconName = (category?.icon ?? 'ellipse-outline') as keyof typeof Ionicons.glyphMap;
  const iconColor = category?.color ?? '#64748B';
  const catLabel = category ? categoryName(category) : '—';

  const dateText = new Date(transaction.occurredAt).toLocaleDateString(
    language === 'be' ? 'be-BY' : language === 'en' ? 'en-US' : 'ru-RU',
    { day: 'numeric', month: 'short' }
  );

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: palette.card,
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <View style={[styles.iconCircle, { backgroundColor: `${iconColor}20` }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>

      <View style={styles.info}>
        <Text style={[styles.title, { color: palette.text }]} numberOfLines={1}>
          {catLabel}
        </Text>
        {(transaction.note || showDate) && (
          <Text style={[styles.subtitle, { color: palette.textSecondary }]} numberOfLines={1}>
            {transaction.note
              ? showDate
                ? `${transaction.note} · ${dateText}`
                : transaction.note
              : dateText}
          </Text>
        )}
      </View>

      <Text
        style={[
          styles.amount,
          { color: isIncome ? palette.income : palette.text },
        ]}>
        {formatMoney(signedAmount, currency, { signed: true })}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    borderRadius: 14,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12.5,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
