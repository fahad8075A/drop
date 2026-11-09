import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadiusValue?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadiusValue = borderRadius.sm,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius: borderRadiusValue,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Skeleton width="48%" height={100} borderRadiusValue={borderRadius.lg} />
        <Skeleton width="48%" height={100} borderRadiusValue={borderRadius.lg} />
      </View>
      <View style={[styles.row, { marginTop: spacing.md }]}>
        <Skeleton width="48%" height={100} borderRadiusValue={borderRadius.lg} />
        <Skeleton width="48%" height={100} borderRadiusValue={borderRadius.lg} />
      </View>
      <Skeleton width="100%" height={220} borderRadiusValue={borderRadius.lg} style={{ marginTop: spacing.lg }} />
      <Skeleton width="100%" height={80} borderRadiusValue={borderRadius.lg} style={{ marginTop: spacing.md }} />
      <Skeleton width="100%" height={80} borderRadiusValue={borderRadius.lg} style={{ marginTop: spacing.md }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
  },
  skeleton: {
    backgroundColor: colors.cardSecondary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

