import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ordersService } from '../../services/orders.service';
import { RootStackParamList } from '../../types/navigation';
import { OrderItem } from '../../types/order';

export const OrderDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'OrderDetail'>>();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { selectedStoreId, selectedStore } = useAuth();
  const { orderId } = route.params;

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', selectedStoreId, orderId],
    queryFn: async () => {
      if (!selectedStoreId) throw new Error('No store selected');
      return ordersService.getOrder(selectedStoreId, orderId);
    },
    enabled: !!selectedStoreId,
  });

  const fulfillMutation = useMutation({
    mutationFn: () => {
      if (!selectedStoreId) throw new Error('No store selected');
      return ordersService.fulfillOrder(selectedStoreId, orderId);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['order', selectedStoreId, orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', selectedStoreId] });
      Alert.alert(
        'Fulfillment Triggered',
        'Automated fulfillment payload dispatched to supplier. Tracking updates will sync automatically.'
      );
    },
    onError: (err: any) => {
      Alert.alert('Fulfillment Error', err.message || 'Unable to trigger fulfillment.');
    },
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: string) => {
      if (!selectedStoreId) throw new Error('No store selected');
      return ordersService.updateOrderStatus(selectedStoreId, orderId, newStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', selectedStoreId, orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', selectedStoreId] });
      Alert.alert('Status Updated', 'Order status was changed successfully.');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err.message || 'Could not update status.');
    },
  });

  const currencySymbol = selectedStore?.currency === 'EUR' ? '€' : '$';

  if (isLoading || !order) {
    return (
      <View style={styles.container}>
        <Header title="Order Summary" onBack={() => navigation.goBack()} />
        <View style={styles.loadingBox}>
          <Text style={{ color: colors.textSecondary }}>Loading order details...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title={`Order #${order.id.slice(-6).toUpperCase()}`}
        subtitle={new Date(order.createdAt).toLocaleString()}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status Card */}
        <Card style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View>
              <Text style={styles.statusLabel}>Payment & Order Status</Text>
              <Text style={styles.paymentMethod}>
                Method: {order.paymentMethod || 'Online Credit Card'}
              </Text>
            </View>
            <Badge label={order.status} />
          </View>

          {/* Supplier Fulfillment Quick Action */}
          {order.status !== 'CANCELLED' && (
            <View style={styles.fulfillmentBanner}>
              <View style={styles.fulfillmentInfo}>
                <Ionicons
                  name="airplane-outline"
                  size={20}
                  color={colors.primaryLight}
                />
                <View style={{ marginLeft: spacing.sm }}>
                  <Text style={styles.fulfillmentTitle}>
                    Fulfillment Status: {order.fulfillment?.status || 'UNFULFILLED'}
                  </Text>
                  {order.fulfillment?.trackingNumber && (
                    <Text style={styles.trackingText}>
                      Track: {order.fulfillment.trackingNumber}
                    </Text>
                  )}
                </View>
              </View>

              {(!order.fulfillment || order.fulfillment.status === 'UNFULFILLED') && (
                <Button
                  title="Dispatch Supplier Fulfillment"
                  variant="primary"
                  size="sm"
                  onPress={() => fulfillMutation.mutate()}
                  loading={fulfillMutation.isPending}
                  style={{ marginTop: spacing.sm }}
                />
              )}
            </View>
          )}
        </Card>

        {/* Customer Information Card */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Customer Information</Text>
          <View style={styles.infoList}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoVal}>
                {order.customerName || 'Guest Customer'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoVal}>{order.customerEmail}</Text>
            </View>
            {order.customerPhone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoVal}>{order.customerPhone}</Text>
              </View>
            )}
            {order.shippingAddress && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Shipping Address</Text>
                <Text style={[styles.infoVal, { flex: 1, textAlign: 'right' }]}>
                  {typeof order.shippingAddress === 'string'
                    ? order.shippingAddress
                    : `${order.shippingAddress.line1 || ''}, ${order.shippingAddress.city || ''}, ${order.shippingAddress.country || ''}`}
                </Text>
              </View>
            )}
          </View>
        </Card>

        {/* Line Items Card */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Purchased Items</Text>
          {order.items && order.items.length > 0 ? (
            order.items.map((item: OrderItem) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemSub}>
                    {currencySymbol}
                    {item.unitPrice.toFixed(2)} × {item.quantity}
                  </Text>
                </View>
                <Text style={styles.itemTotal}>
                  {currencySymbol}
                  {item.totalPrice.toFixed(2)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={{ color: colors.textSecondary, marginTop: spacing.xs }}>
              Single line fulfillment item
            </Text>
          )}

          {/* Totals Breakdown */}
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalVal}>
                {currencySymbol}
                {(order.subtotal || order.totalAmount).toFixed(2)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Shipping Fee</Text>
              <Text style={styles.totalVal}>
                {currencySymbol}
                {(order.shippingFee || 0).toFixed(2)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Estimated Tax</Text>
              <Text style={styles.totalVal}>
                {currencySymbol}
                {(order.taxFee || 0).toFixed(2)}
              </Text>
            </View>
            <View style={[styles.totalRow, styles.grandTotalRow]}>
              <Text style={styles.grandTotalLabel}>Grand Total</Text>
              <Text style={styles.grandTotalVal}>
                {currencySymbol}
                {order.totalAmount.toFixed(2)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Status Actions */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Manual Status Actions</Text>
          <View style={styles.statusButtonsRow}>
            <Button
              title="Mark Paid"
              variant="outline"
              size="sm"
              onPress={() => statusMutation.mutate('PAID')}
              style={{ flex: 1, marginRight: spacing.xs }}
            />
            <Button
              title="Mark Fulfilled"
              variant="outline"
              size="sm"
              onPress={() => statusMutation.mutate('FULFILLED')}
              style={{ flex: 1, marginRight: spacing.xs }}
            />
            <Button
              title="Cancel Order"
              variant="secondary"
              size="sm"
              onPress={() => statusMutation.mutate('CANCELLED')}
              style={{ flex: 1 }}
            />
          </View>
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
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  statusCard: {
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  paymentMethod: {
    fontSize: 13,
    color: colors.textPrimary,
    marginTop: 2,
  },
  fulfillmentBanner: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fulfillmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fulfillmentTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  trackingText: {
    fontSize: 12,
    color: colors.primaryLight,
    marginTop: 2,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  infoList: {
    marginTop: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  totalsBox: {
    marginTop: spacing.md,
    paddingTop: spacing.xs,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  totalVal: {
    fontSize: 13,
    color: colors.textPrimary,
  },
  grandTotalRow: {
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  grandTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  grandTotalVal: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
  },
  statusButtonsRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
});

