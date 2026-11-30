import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useApp } from '@/src/context/AppContext';
import { THEME_OPTIONS, useAppPalette } from '@/src/theme/palette';
import {
  CurrencyCode,
  LanguageCode,
  TransactionType,
} from '@/src/types/models';
import { buildTransactionsCsv } from '@/src/utils/formatters';

const CURRENCIES: Array<{ code: CurrencyCode; label: string }> = [
  { code: 'BYN', label: 'BYN (Br)' },
  { code: 'USD', label: 'USD ($)' },
  { code: 'EUR', label: 'EUR (€)' },
];

const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'be', label: 'Беларуская' },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];

const ICON_OPTIONS = [
  'cart-outline',
  'cafe-outline',
  'car-outline',
  'home-outline',
  'heart-outline',
  'bag-handle-outline',
  'game-controller-outline',
  'wallet-outline',
  'gift-outline',
  'airplane-outline',
  'fitness-outline',
  'book-outline',
];

const COLOR_OPTIONS = [
  '#10B981',
  '#3B82F6',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#64748B',
];

export default function SettingsScreen() {
  const {
    currency,
    setCurrency,
    language,
    setLanguage,
    theme,
    setTheme,
    categories,
    allTransactions,
    addCategory,
    removeCategory,
    clearData,
    categoryName,
    t,
  } = useApp();
  const palette = useAppPalette();

  const [showAddCat, setShowAddCat] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatIcon, setNewCatIcon] = useState(ICON_OPTIONS[0]);
  const [newCatColor, setNewCatColor] = useState(COLOR_OPTIONS[0]);

  const handleAddCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    await addCategory({
      name: trimmed,
      type: newCatType,
      icon: newCatIcon,
      color: newCatColor,
    });
    setNewCatName('');
    setShowAddCat(false);
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await removeCategory(id);
    } catch (err) {
      if (err instanceof Error && err.message === 'CATEGORY_IN_USE') {
        Alert.alert(t('category_in_use_title'), t('category_in_use_msg'));
      }
    }
  };

  const handleExportCsv = async () => {
    const csv = buildTransactionsCsv(
      allTransactions,
      categories,
      currency,
      categoryName
    );
    const file = new File(Paths.cache, 'mycash-export.csv');
    file.write(csv);
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(file.uri, {
        mimeType: 'text/csv',
        dialogTitle: t('export_csv'),
      });
    } else {
      Alert.alert(t('export_csv'), file.uri);
    }
  };

  const handleConfirmClearData = async () => {
    await clearData();
    setConfirmingClear(false);
    Alert.alert(t('clear_data_done'));
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      {/* Currency */}
      <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
        {t('currency_section')}
      </Text>
      <View style={styles.chipRow}>
        {CURRENCIES.map((item) => {
          const active = currency === item.code;
          return (
            <Pressable
              key={item.code}
              onPress={() => setCurrency(item.code)}
              style={[
                styles.optionBtn,
                {
                  backgroundColor: active ? palette.primary : palette.card,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <Text
                style={[
                  styles.optionText,
                  { color: active ? '#FFFFFF' : palette.text },
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Language */}
      <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
        {t('language_section')}
      </Text>
      <View style={styles.chipRow}>
        {LANGUAGES.map((item) => {
          const active = language === item.code;
          return (
            <Pressable
              key={item.code}
              onPress={() => setLanguage(item.code)}
              style={[
                styles.optionBtn,
                {
                  backgroundColor: active ? palette.primary : palette.card,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <Text
                style={[
                  styles.optionText,
                  { color: active ? '#FFFFFF' : palette.text },
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Theme */}
      <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
        {t('theme_section')}
      </Text>
      <View style={styles.themeGrid}>
        {THEME_OPTIONS.map((item) => {
          const active = theme === item.code;
          return (
            <Pressable
              key={item.code}
              onPress={() => setTheme(item.code)}
              style={[
                styles.themeCard,
                {
                  backgroundColor: active ? palette.primary : palette.card,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <View style={styles.swatchWrap}>
                <View
                  style={[
                    styles.swatchBg,
                    { backgroundColor: item.bgPreview, borderColor: palette.border },
                  ]}>
                  <View
                    style={[
                      styles.swatchAccent,
                      { backgroundColor: item.accentPreview },
                    ]}
                  />
                </View>
              </View>
              <Text
                style={[
                  styles.optionText,
                  { color: active ? '#FFFFFF' : palette.text },
                ]}
                numberOfLines={1}>
                {t(item.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Categories */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
          {t('categories_section')}
        </Text>
        <Pressable onPress={() => setShowAddCat((prev) => !prev)}>
          <Text style={[styles.addLink, { color: palette.primary }]}>
            {showAddCat ? t('cancel') : `+ ${t('add_category')}`}
          </Text>
        </Pressable>
      </View>

      {showAddCat && (
        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}>
          <View style={styles.chipRow}>
            {(['expense', 'income'] as TransactionType[]).map((tp) => {
              const active = newCatType === tp;
              return (
                <Pressable
                  key={tp}
                  onPress={() => setNewCatType(tp)}
                  style={[
                    styles.optionBtn,
                    {
                      backgroundColor: active
                        ? tp === 'expense'
                          ? palette.expense
                          : palette.income
                        : palette.cardSecondary,
                      borderColor: palette.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? '#FFFFFF' : palette.text },
                    ]}>
                    {tp === 'expense' ? t('type_expense') : t('type_income')}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={newCatName}
            onChangeText={setNewCatName}
            placeholder={t('new_category_name')}
            placeholderTextColor={palette.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: palette.cardSecondary,
                color: palette.text,
              },
            ]}
          />

          <Text style={[styles.subLabel, { color: palette.textSecondary }]}>
            {t('choose_icon')}
          </Text>
          <View style={styles.iconGrid}>
            {ICON_OPTIONS.map((ic) => {
              const active = newCatIcon === ic;
              return (
                <Pressable
                  key={ic}
                  onPress={() => setNewCatIcon(ic)}
                  style={[
                    styles.iconChoice,
                    {
                      backgroundColor: active
                        ? `${newCatColor}25`
                        : palette.cardSecondary,
                      borderColor: active ? newCatColor : 'transparent',
                    },
                  ]}>
                  <Ionicons
                    name={ic as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={active ? newCatColor : palette.textSecondary}
                  />
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.subLabel, { color: palette.textSecondary }]}>
            {t('choose_color')}
          </Text>
          <View style={styles.colorRow}>
            {COLOR_OPTIONS.map((col) => (
              <Pressable
                key={col}
                onPress={() => setNewCatColor(col)}
                style={[
                  styles.colorDot,
                  { backgroundColor: col },
                  newCatColor === col && styles.colorDotActive,
                ]}
              />
            ))}
          </View>

          <Pressable
            onPress={handleAddCategory}
            style={[styles.primaryBtn, { backgroundColor: palette.primary }]}>
            <Text style={styles.primaryBtnText}>{t('add')}</Text>
          </Pressable>
        </View>
      )}

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        {categories.map((cat, idx) => (
          <View
            key={cat.id}
            style={[
              styles.catRow,
              idx > 0 && { borderTopWidth: 1, borderTopColor: palette.border },
            ]}>
            <View style={[styles.catBadge, { backgroundColor: `${cat.color}20` }]}>
              <Ionicons
                name={cat.icon as keyof typeof Ionicons.glyphMap}
                size={18}
                color={cat.color}
              />
            </View>
            <Text style={[styles.catName, { color: palette.text }]}>
              {categoryName(cat)}
            </Text>
            <Text style={[styles.catTypeTag, { color: palette.textSecondary }]}>
              {cat.type === 'expense' ? t('type_expense') : t('type_income')}
            </Text>
            {!cat.isDefault && (
              <Pressable
                onPress={() => handleDeleteCategory(cat.id)}
                hitSlop={8}>
                <Ionicons name="trash-outline" size={18} color={palette.danger} />
              </Pressable>
            )}
          </View>
        ))}
      </View>

      {/* Data & Backup */}
      <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
        {t('data_section')}
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Pressable onPress={handleExportCsv} style={styles.actionRow}>
          <Ionicons name="share-outline" size={20} color={palette.primary} />
          <Text style={[styles.actionText, { color: palette.text }]}>
            {t('export_csv')} ({allTransactions.length})
          </Text>
        </Pressable>
      </View>

      {/* Danger Zone: Delete all transactions in a separate block with 2-step confirmation */}
      <View
        style={[
          styles.card,
          styles.dangerCard,
          { backgroundColor: palette.card, borderColor: `${palette.danger}44` },
        ]}>
        {!confirmingClear ? (
          <Pressable
            onPress={() => setConfirmingClear(true)}
            style={styles.actionRow}>
            <Ionicons name="trash-outline" size={20} color={palette.danger} />
            <Text style={[styles.actionText, { color: palette.danger }]}>
              {t('clear_data')}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.confirmBox}>
            <Text style={[styles.confirmTitle, { color: palette.danger }]}>
              {t('clear_data_title')}
            </Text>
            <Text style={[styles.confirmMsg, { color: palette.textSecondary }]}>
              {t('clear_data_msg')}
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                onPress={() => setConfirmingClear(false)}
                style={[
                  styles.confirmBtn,
                  { backgroundColor: palette.cardSecondary },
                ]}>
                <Text style={[styles.confirmBtnText, { color: palette.text }]}>
                  {t('cancel')}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmClearData}
                style={[styles.confirmBtn, { backgroundColor: palette.danger }]}>
                <Text style={[styles.confirmBtnText, { color: '#FFFFFF' }]}>
                  {t('clear_data_confirm_btn')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <Text style={[styles.footerNote, { color: palette.textSecondary }]}>
        {t('local_storage_note')}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 48,
    gap: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 4,
  },
  addLink: {
    fontSize: 14,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeCard: {
    width: '48.8%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  swatchWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchAccent: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  optionBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconChoice: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  catBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  catTypeTag: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowDivider: {
    height: 1,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12.5,
    marginTop: 6,
  },
  dangerCard: {
    marginTop: 8,
  },
  confirmBox: {
    paddingVertical: 6,
    gap: 8,
  },
  confirmTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  confirmMsg: {
    fontSize: 13,
    lineHeight: 18,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
