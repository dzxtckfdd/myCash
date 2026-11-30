import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import { useAppPalette } from '@/src/theme/palette';
import { CurrencyCode, TimeBucket, TransactionType } from '@/src/types/models';
import { formatMoney } from '@/src/utils/formatters';

interface BarChartProps {
  buckets: TimeBucket[];
  type: TransactionType;
  currency: CurrencyCode;
}

export function BarChart({ buckets, type, currency }: BarChartProps) {
  const palette = useAppPalette();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const width = 320;
  const height = 170;
  const padTop = 16;
  const padBottom = 26;
  const chartHeight = height - padTop - padBottom;

  const values = buckets.map((b) =>
    type === 'income' ? b.incomeMinor : b.expenseMinor
  );
  const maxVal = Math.max(...values, 100);
  const barColor = type === 'income' ? palette.income : palette.primary;

  const count = Math.max(buckets.length, 1);
  const slotWidth = width / count;
  const barWidth = Math.max(4, Math.min(24, slotWidth * 0.62));
  const labelStep = count > 16 ? Math.ceil(count / 7) : count > 10 ? 2 : 1;

  const selectedBucket =
    selectedIndex !== null ? buckets[selectedIndex] ?? null : null;
  const selectedVal =
    selectedIndex !== null ? values[selectedIndex] ?? 0 : 0;

  return (
    <View style={styles.container}>
      {selectedBucket && (
        <View
          style={[
            styles.tooltip,
            { backgroundColor: palette.cardSecondary },
          ]}>
          <Text style={[styles.tooltipLabel, { color: palette.textSecondary }]}>
            {selectedBucket.label}:
          </Text>
          <Text style={[styles.tooltipValue, { color: palette.text }]}>
            {formatMoney(selectedVal, currency)}
          </Text>
        </View>
      )}

      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Baseline */}
        <Line
          x1={0}
          y1={padTop + chartHeight}
          x2={width}
          y2={padTop + chartHeight}
          stroke={palette.border}
          strokeWidth={1}
        />
        {/* Midline */}
        <Line
          x1={0}
          y1={padTop + chartHeight / 2}
          x2={width}
          y2={padTop + chartHeight / 2}
          stroke={palette.border}
          strokeDasharray="4 4"
          strokeWidth={1}
        />

        {buckets.map((bucket, idx) => {
          const val = values[idx];
          const barHeight = val > 0 ? Math.max(4, (val / maxVal) * chartHeight) : 2;
          const x = idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = padTop + chartHeight - barHeight;
          const isSelected = selectedIndex === idx;

          return (
            <React.Fragment key={bucket.key}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={Math.min(4, barWidth / 2)}
                fill={val > 0 ? barColor : palette.cardSecondary}
                fillOpacity={
                  selectedIndex === null || isSelected ? 1 : 0.4
                }
                onPress={() =>
                  setSelectedIndex(isSelected ? null : idx)
                }
              />
              {idx % labelStep === 0 && (
                <SvgText
                  x={idx * slotWidth + slotWidth / 2}
                  y={height - 6}
                  fontSize={10}
                  fill={palette.textSecondary}
                  textAnchor="middle">
                  {bucket.label}
                </SvgText>
              )}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  tooltip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  tooltipLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  tooltipValue: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
