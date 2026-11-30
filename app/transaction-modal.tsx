import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useApp } from '@/src/context/AppContext';
import { useAppPalette } from '@/src/theme/palette';
import { TransactionType } from '@/src/types/models';
import {
  formatMinorForInput,
  parseAmountInputToMinor,
} from '@/src/utils/formatters';

export default function TransactionModal() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editingId = id ? Number(id) : null;

  const {
    allTransactions,
    categories,
    currency,
    language,
    addTransaction,
    editTransaction,
    removeTransaction,
    categoryName,
    t,
  } = useApp();
  const palette = useAppPalette();

  const existing = useMemo(
    () =>
      editingId ? allTransactions.find((tx) => tx.id === editingId) ?? null : null,
    [allTransactions, editingId]
  );

  const [type, setType] = useState<TransactionType>(existing?.type ?? 'expense');
  const [amountText, setAmountText] = useState(
    existing ? formatMinorForInput(existing.amountMinor) : ''
  );
  const [categoryId, setCategoryId] = useState<number | null>(
    existing?.categoryId ?? null
  );
  const [occurredAt, setOccurredAt] = useState<Date>(
    existing ? new Date(existing.occurredAt) : new Date()
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (
      categoryId === null ||
      !filteredCategories.some((c) => c.id === categoryId)
    ) {
      setCategoryId(filteredCategories[0]?.id ?? null);
    }
  }, [filteredCategories, categoryId]);

  const handleSave = async () => {
    const amountMinor = parseAmountInputToMinor(amountText);
    if (amountMinor === null) {
      Alert.alert(t('invalid_amount'));
      return;
    }
    if (categoryId === null) {
      Alert.alert(t('select_category'));
      return;
    }

    const payload = {
      amountMinor,
      type,
      categoryId,
      occurredAt: occurredAt.toISOString(),
      note,
    };

    if (editingId) {
      await editTransaction(editingId, payload);
    } else {
      await addTransaction(payload);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    router.back();
  };

  const handleDelete = () => {
    if (!editingId) return;
    Alert.alert(t('delete_transaction_title'), t('delete_transaction_msg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await removeTransaction(editingId);
          router.back();
        },
      },
    ]);
  };

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (event.type !== 'dismissed' && selected) {
      setOccurredAt(selected);
    }
  };

  const currencySuffix = currency === 'BYN' ? 'Br' : currency === 'USD' ? '$' : '€';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: palette.background }]}>
      <Stack.Screen
        options={{
          title: editingId ? t('edit_transaction') : t('new_transaction'),
          headerStyle: { backgroundColor: palette.card },
          headerTintColor: palette.text,
          headerRight: () =>
            editingId ? (
              <Pressable onPress={handleDelete} hitSlop={10}>
                <Ionicons name="trash-outline" size={22} color={palette.danger} />
              </Pressable>
            ) : null,
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        {/* Type Segmented Switch */}
        <View
          style={[
            styles.segment,
            { backgroundColor: palette.cardSecondary, borderColor: palette.border },
          ]}>
          {(['expense', 'income'] as TransactionType[]).map((tp) => {
            const active = type === tp;
            const activeBg = tp === 'expense' ? palette.expense : palette.income;
            return (
              <Pressable
                key={tp}
                onPress={() => setType(tp)}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: activeBg },
                ]}>
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? '#FFFFFF' : palette.textSecondary },
                  ]}>
                  {tp === 'expense' ? t('type_expense') : t('type_income')}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Amount Input */}
        <View
          style={[
            styles.amountCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}>
          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            placeholder={t('amount_placeholder')}
            placeholderTextColor={palette.textSecondary}
            keyboardType="decimal-pad"
            autoFocus={!editingId}
            style={[styles.amountInput, { color: palette.text }]}
          />
          <Text style={[styles.currencyTag, { color: palette.textSecondary }]}>
            {currencySuffix}
          </Text>
        </View>

        {/* Category Grid */}
        <Text style={[styles.label, { color: palette.textSecondary }]}>
          {t('category_label')}
        </Text>
        <View style={styles.catGrid}>
          {filteredCategories.map((cat) => {
            const selected = cat.id === categoryId;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setCategoryId(cat.id)}
                style={[
                  styles.catItem,
                  {
                    backgroundColor: selected ? `${cat.color}22` : palette.card,
                    borderColor: selected ? cat.color : palette.border,
                  },
                ]}>
                <View
                  style={[
                    styles.catIconWrap,
                    { backgroundColor: `${cat.color}20` },
                  ]}>
                  <Ionicons
                    name={cat.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={cat.color}
                  />
                </View>
                <Text
                  style={[styles.catText, { color: palette.text }]}
                  numberOfLines={1}>
                  {categoryName(cat)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Date */}
        <Text style={[styles.label, { color: palette.textSecondary }]}>
          {t('date_label')}
        </Text>
        <Pressable
          onPress={() => setShowDatePicker((prev) => !prev)}
          style={[
            styles.fieldRow,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}>
          <Ionicons name="calendar-outline" size={20} color={palette.primary} />
          <Text style={[styles.fieldText, { color: palette.text }]}>
            {occurredAt.toLocaleDateString(
              language === 'be' ? 'be-BY' : language === 'en' ? 'en-US' : 'ru-RU',
              { day: 'numeric', month: 'long', year: 'numeric' }
            )}
          </Text>
        </Pressable>

        {showDatePicker && (
          <View
            style={[
              styles.pickerBox,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}>
            <DateTimePicker
              value={occurredAt}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={handleDateChange}
            />
          </View>
        )}

        {/* Note */}
        <Text style={[styles.label, { color: palette.textSecondary }]}>
          {t('note_label')}
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t('note_placeholder')}
          placeholderTextColor={palette.textSecondary}
          style={[
            styles.noteInput,
            {
              backgroundColor: palette.card,
              borderColor: palette.border,
              color: palette.text,
            },
          ]}
        />

        {/* Save Button */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: palette.primary, opacity: pressed ? 0.85 : 1 },
          ]}>
          <Text style={styles.saveText}>{t('save')}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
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
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '700',
  },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
  },
  amountInput: {
    fontSize: 38,
    fontWeight: '800',
    textAlign: 'center',
    minWidth: 120,
    fontVariant: ['tabular-nums'],
  },
  currencyTag: {
    fontSize: 24,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catItem: {
    width: '31.5%',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 6,
  },
  catIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fieldText: {
    fontSize: 15,
    fontWeight: '600',
  },
  pickerBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 8,
  },
  noteInput: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  saveBtn: {
    marginTop: 10,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
