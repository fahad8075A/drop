import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  subtext?: string;
  style?: StyleProp<ViewStyle>;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  iconColor = colors.primaryLight,
  subtext,
  style,
}) => {
  return (
    <View style={[styles.card, shadows.sm, style]}>
      <View style={styles.topRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.iconWrapper, { backgroundColor: `${iconColor}1A` }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
      </View>
      <Text style={styles.value}>{value}</Text>
      <View style={styles.footerRow}>
        {change && (
          <View style={styles.trendRow}>
            <Ionicons
              name={isPositive ? 'arrow-up' : 'arrow-down'}
              size={13}
              color={isPositive ? colors.success : colors.danger}
            />
            <Text
              style={[
                styles.changeText,
                { color: isPositive ? colors.success : colors.danger },
              ]}
            >
              {change}
            </Text>
          </View>
        )}
        {subtext && <Text style={styles.subtext}>{subtext}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 150,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.xs + 2,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 2,
  },
  subtext: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
