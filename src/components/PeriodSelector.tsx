import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/src/context/AppContext';
import { TranslationKey } from '@/src/i18n/translations';
import { useAppPalette } from '@/src/theme/palette';
import { PeriodPreset } from '@/src/types/models';
import { formatPeriodLabel } from '@/src/utils/periods';

const PRESETS: Array<{ id: PeriodPreset; labelKey: TranslationKey }> = [
  { id: 'day', labelKey: 'period_day' },
  { id: 'week', labelKey: 'period_week' },
  { id: 'month', labelKey: 'period_month' },
  { id: 'year', labelKey: 'period_year' },
  { id: 'custom', labelKey: 'period_custom' },
];

export function PeriodSelector() {
  const {
    periodPreset,
    setPeriodPreset,
    stepPeriod,
    periodRange,
    customRange,
    setCustomRange,
    language,
    t,
  } = useApp();
  const palette = useAppPalette();
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);

  const label = formatPeriodLabel(periodPreset, periodRange, language);

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setPicking(null);
    }
    if (event.type === 'dismissed' || !selected || !picking) return;
    if (picking === 'start') {
      setCustomRange({ start: selected, end: customRange.end });
    } else {
      setCustomRange({ start: customRange.start, end: selected });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsRow}>
        {PRESETS.map((item) => {
          const active = periodPreset === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setPeriodPreset(item.id)}
              style={[
                styles.pill,
                {
                  backgroundColor: active ? palette.primary : palette.card,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <Text
                style={[
                  styles.pillText,
                  { color: active ? '#FFFFFF' : palette.textSecondary },
                ]}>
                {t(item.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {periodPreset !== 'custom' ? (
        <View
          style={[
            styles.navigator,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}>
          <Pressable
            onPress={() => stepPeriod(-1)}
            hitSlop={10}
            style={styles.navBtn}>
            <Ionicons name="chevron-back" size={20} color={palette.text} />
          </Pressable>
          <Text style={[styles.periodTitle, { color: palette.text }]}>{label}</Text>
          <Pressable
            onPress={() => stepPeriod(1)}
            hitSlop={10}
            style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={20} color={palette.text} />
          </Pressable>
        </View>
      ) : (
        <View style={styles.customRow}>
          <Pressable
            onPress={() => setPicking(picking === 'start' ? null : 'start')}
            style={[
              styles.dateBtn,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}>
            <Text style={[styles.dateLabel, { color: palette.textSecondary }]}>
              {t('from_date')}:
            </Text>
            <Text style={[styles.dateValue, { color: palette.text }]}>
              {customRange.start.toLocaleDateString()}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPicking(picking === 'end' ? null : 'end')}
            style={[
              styles.dateBtn,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}>
            <Text style={[styles.dateLabel, { color: palette.textSecondary }]}>
              {t('to_date')}:
            </Text>
            <Text style={[styles.dateValue, { color: palette.text }]}>
              {customRange.end.toLocaleDateString()}
            </Text>
          </Pressable>
        </View>
      )}

      {picking && (
        <View
          style={[
            styles.pickerWrap,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}>
          <DateTimePicker
            value={picking === 'start' ? customRange.start : customRange.end}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={handleDateChange}
          />
          {Platform.OS === 'ios' && (
            <Pressable
              onPress={() => setPicking(null)}
              style={[styles.doneBtn, { backgroundColor: palette.primary }]}>
              <Text style={styles.doneText}>OK</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  pillsRow: {
    gap: 8,
    paddingHorizontal: 2,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  navigator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  navBtn: {
    padding: 4,
  },
  periodTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  customRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dateLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  pickerWrap: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 8,
    overflow: 'hidden',
  },
  doneBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 6,
  },
  doneText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
