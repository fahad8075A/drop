import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';

export type BadgeVariant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'default'
  | 'primary'
  | 'ai';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant,
  size = 'md',
  dot = false,
  style,
  textStyle,
}) => {
  const getComputedVariant = (): BadgeVariant => {
    if (variant) return variant;
    const l = label.toUpperCase();
    if (['PAID', 'PUBLISHED', 'ACTIVE', 'COMPLETED', 'SHIPPED', 'DELIVERED', 'OPTIMAL', 'LIVE'].includes(l)) {
      return 'success';
    }
    if (['PENDING', 'PROCESSING', 'TRIALING', 'DRAFT'].includes(l)) {
      return 'warning';
    }
    if (['CANCELLED', 'FAILED', 'SUSPENDED', 'EXPIRED'].includes(l)) {
      return 'danger';
    }
    if (['AI', 'COPILOT', 'GENERATIVE', 'AUTO'].includes(l)) {
      return 'ai';
    }
    if (['FULFILLED', 'OWNER', 'CONNECTED'].includes(l)) {
      return 'primary';
    }
    return 'default';
  };

  const computedVariant = getComputedVariant();

  const getBadgeColors = () => {
    switch (computedVariant) {
      case 'success':
        return {
          bg: colors.successBg,
          text: colors.successText,
          border: colors.successBorder,
          dotColor: colors.success,
        };
      case 'warning':
        return {
          bg: colors.warningBg,
          text: colors.warningText,
          border: colors.warningBorder,
          dotColor: colors.warning,
        };
      case 'danger':
        return {
          bg: colors.dangerBg,
          text: colors.dangerText,
          border: colors.dangerBorder,
          dotColor: colors.danger,
        };
      case 'info':
        return {
          bg: colors.infoBg,
          text: colors.infoText,
          border: colors.infoBorder,
          dotColor: colors.info,
        };
      case 'ai':
        return {
          bg: colors.accentBg,
          text: colors.accent,
          border: colors.accentBorder,
          dotColor: colors.accent,
        };
      case 'primary':
        return {
          bg: colors.primaryBg,
          text: colors.primaryIndigo,
          border: colors.primaryBorder,
          dotColor: colors.primaryIndigo,
        };
      case 'default':
      default:
        return {
          bg: colors.cardSecondary,
          text: colors.textSecondary,
          border: colors.border,
          dotColor: colors.textMuted,
        };
    }
  };

  const { bg, text, border, dotColor } = getBadgeColors();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bg, borderColor: border },
        size === 'sm' && styles.badgeSm,
        style,
      ]}
    >
      {dot && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      <Text
        style={[
          styles.text,
          { color: text },
          size === 'sm' && styles.textSm,
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1.5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  textSm: {
    fontSize: 10,
    letterSpacing: 0.3,
  },
});
