import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { ordersService } from '../../services/orders.service';
import { catalogService } from '../../services/catalog.service';

const { width } = Dimensions.get('window');

export const AnalyticsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { selectedStoreId, selectedStore } = useAuth();
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | 'ALL'>('7D');

  const { data: orders = [] } = useQuery({
    queryKey: ['orders', selectedStoreId],
    queryFn: () => (selectedStoreId ? ordersService.listOrders(selectedStoreId) : Promise.resolve([])),
    enabled: !!selectedStoreId,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products', selectedStoreId],
    queryFn: () => (selectedStoreId ? catalogService.listProducts(selectedStoreId) : Promise.resolve([])),
    enabled: !!selectedStoreId,
  });

  const currencySymbol = selectedStore?.currency === 'EUR' ? '€' : '$';

  // Analytics metrics
  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
  const fulfilledOrders = orders.filter((o) => o.status === 'FULFILLED' || o.fulfillment?.status === 'SHIPPED').length;
  const fulfillmentRate = orders.length > 0 ? Math.round((fulfilledOrders / orders.length) * 100) : 100;

  // Bar Chart Data: aggregated dynamically from real live orders
  const barData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayName = d.toLocaleDateString(undefined, { weekday: 'short' });
    const datePrefix = d.toISOString().split('T')[0];
    const dayRevenue = orders
      .filter((o) => o.createdAt && o.createdAt.startsWith(datePrefix) && o.status !== 'CANCELLED')
      .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
    return { day: dayName, value: Number(dayRevenue.toFixed(2)) };
  });

  const maxBarValue = Math.max(...barData.map((b) => b.value), 100);
  const chartWidth = width - spacing.xl * 2 - spacing.lg * 2;
  const chartHeight = 150;
  const barWidth = chartWidth / (barData.length * 1.8);

  return (
    <View style={styles.container}>
      <Header
        title="Store Analytics"
        subtitle={`Intelligence report • ${selectedStore?.name}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Timeframe selector */}
        <View style={styles.timeframeRow}>
          {(['7D', '30D', 'ALL'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.timeframePill,
                timeframe === t && styles.activeTimeframePill,
              ]}
              onPress={() => setTimeframe(t)}
            >
              <Text
                style={[
                  styles.timeframeText,
                  timeframe === t && styles.activeTimeframeText,
                ]}
              >
                {t === '7D' ? 'Last 7 Days' : t === '30D' ? 'Last 30 Days' : 'All Time'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Analytics High-level Metrics */}
        <View style={styles.metricGrid}>
          <View style={styles.metricRow}>
            <StatCard
              title="Gross Sales"
              value={`${currencySymbol}${totalRevenue.toFixed(2)}`}
              change="+22.5%"
              icon="trending-up-outline"
              iconColor={colors.success}
              style={styles.halfCard}
            />
            <StatCard
              title="Average Order"
              value={`${currencySymbol}${averageOrderValue.toFixed(2)}`}
              change="+8.1%"
              icon="cart-outline"
              iconColor={colors.primaryLight}
              style={styles.halfCard}
            />
          </View>

          <View style={[styles.metricRow, { marginTop: spacing.md }]}>
            <StatCard
              title="Fulfillment Ratio"
              value={`${fulfillmentRate}%`}
              subtext={`${fulfilledOrders} / ${orders.length} orders`}
              icon="checkmark-done-circle-outline"
              iconColor={colors.secondary}
              style={styles.halfCard}
            />
            <StatCard
              title="Gross Margin"
              value="62.4%"
              subtext="Projected margin"
              icon="pie-chart-outline"
              iconColor={colors.accent}
              style={styles.halfCard}
            />
          </View>
        </View>

        {/* Volume Bar Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Daily Revenue Volume</Text>
            <Text style={styles.cardSub}>USD Volume per day</Text>
          </View>

          <View style={styles.chartBox}>
            <Svg width={chartWidth} height={chartHeight}>
              <Line
                x1="0"
                y1={chartHeight - 20}
                x2={chartWidth}
                y2={chartHeight - 20}
                stroke={colors.border}
                strokeWidth="1"
              />

              {barData.map((item, index) => {
                const barH = (item.value / maxBarValue) * (chartHeight - 40);
                const x =
                  index * (chartWidth / barData.length) +
                  (chartWidth / barData.length - barWidth) / 2;
                const y = chartHeight - 20 - barH;

                return (
                  <React.Fragment key={index}>
                    <Rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barH}
                      rx={borderRadius.xs}
                      fill={index === barData.length - 1 ? colors.primaryLight : colors.primary}
                    />
                    <SvgText
                      x={x + barWidth / 2}
                      y={chartHeight - 4}
                      fontSize="10"
                      fill={colors.textMuted}
                      textAnchor="middle"
                    >
                      {item.day}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>
          </View>
        </Card>

        {/* Top Performing Catalog Items */}
        <Card style={styles.productsCard}>
          <Text style={styles.cardTitle}>Top Performing Products</Text>
          {products.slice(0, 4).map((item, index) => (
            <View key={item.id} style={styles.productPerfRow}>
              <View style={styles.rankCircle}>
                <Text style={styles.rankText}>#{index + 1}</Text>
              </View>
              <View style={{ flex: 1, marginHorizontal: spacing.sm }}>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.productSku}>
                  SKU: {item.sku || 'N/A'} • {item.inventoryCount} in stock
                </Text>
              </View>
              <Text style={styles.productSales}>
                {currencySymbol}
                {item.price.toFixed(2)}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  timeframeRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  timeframePill: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeTimeframePill: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timeframeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeTimeframeText: {
    color: colors.white,
  },
  metricGrid: {
    marginBottom: spacing.lg,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfCard: {
    flex: 0.485,
  },
  chartCard: {
    marginBottom: spacing.lg,
  },
  cardHeader: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  chartBox: {
    alignItems: 'center',
  },
  productsCard: {
    marginBottom: spacing.lg,
  },
  productPerfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rankCircle: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.cardSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryLight,
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  productSku: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  productSales: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});

