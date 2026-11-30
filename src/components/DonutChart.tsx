import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { useAppPalette } from '@/src/theme/palette';
import { CategoryAggregate, CurrencyCode } from '@/src/types/models';
import { formatMoney } from '@/src/utils/formatters';

interface DonutChartProps {
  data: CategoryAggregate[];
  totalMinor: number;
  currency: CurrencyCode;
  centerLabel: string;
  selectedCategoryId: number | null;
  onSelectCategory: (categoryId: number | null) => void;
  resolveName: (item: CategoryAggregate) => string;
}

export function DonutChart({
  data,
  totalMinor,
  currency,
  centerLabel,
  selectedCategoryId,
  onSelectCategory,
  resolveName,
}: DonutChartProps) {
  const palette = useAppPalette();
  const size = 200;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const selectedItem =
    selectedCategoryId !== null
      ? data.find((d) => d.category.id === selectedCategoryId) ?? null
      : null;

  let cumulativePercent = 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.chartBox}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
            {totalMinor <= 0 ? (
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={palette.cardSecondary}
                strokeWidth={strokeWidth}
                fill="transparent"
              />
            ) : (
              data.map((item) => {
                const fraction = item.totalMinor / totalMinor;
                const arcLength = Math.max(0, fraction * circumference);
                const strokeDashoffset = -cumulativePercent * circumference;
                cumulativePercent += fraction;

                const isDimmed =
                  selectedCategoryId !== null &&
                  selectedCategoryId !== item.category.id;

                return (
                  <Circle
                    key={item.category.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={item.category.color}
                    strokeOpacity={isDimmed ? 0.3 : 1}
                    strokeWidth={
                      selectedCategoryId === item.category.id
                        ? strokeWidth + 4
                        : strokeWidth
                    }
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="butt"
                    fill="transparent"
                    onPress={() =>
                      onSelectCategory(
                        selectedCategoryId === item.category.id
                          ? null
                          : item.category.id
                      )
                    }
                  />
                );
              })
            )}
          </G>
        </Svg>

        <View style={styles.centerOverlay} pointerEvents="none">
          <Text
            style={[styles.centerTitle, { color: palette.textSecondary }]}
            numberOfLines={1}>
            {selectedItem ? resolveName(selectedItem) : centerLabel}
          </Text>
          <Text
            style={[styles.centerAmount, { color: palette.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit>
            {formatMoney(
              selectedItem ? selectedItem.totalMinor : totalMinor,
              currency
            )}
          </Text>
          {selectedItem && (
            <Text style={[styles.centerPct, { color: selectedItem.category.color }]}>
              {selectedItem.percentage.toFixed(1)}%
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  chartBox: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    width: 122,
    alignItems: 'center',
    gap: 2,
  },
  centerTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  centerAmount: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  centerPct: {
    fontSize: 12,
    fontWeight: '700',
  },
});
