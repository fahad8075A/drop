import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { EmptyState } from '../../components/common/EmptyState';
import { StoreSelectorModal } from '../../components/common/StoreSelectorModal';
import { ordersService } from '../../services/orders.service';
import { RootStackParamList } from '../../types/navigation';
import { Order, OrderStatus } from '../../types/order';

export const OrdersListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedStore, selectedStoreId } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'PAID' | 'FULFILLED'>('ALL');
  const [showStoreModal, setShowStoreModal] = useState(false);

  const {
    data: orders = [],
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['orders', selectedStoreId],
    queryFn: () => (selectedStoreId ? ordersService.listOrders(selectedStoreId) : Promise.resolve([])),
    enabled: !!selectedStoreId,
  });

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === 'ALL' ? true : order.status === statusFilter;
    const term = search.toLowerCase().trim();
    const matchesSearch =
      !term ||
      (order.customerName && order.customerName.toLowerCase().includes(term)) ||
      order.customerEmail.toLowerCase().includes(term) ||
      order.id.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const currencySymbol = selectedStore?.currency === 'EUR' ? '€' : '$';

  return (
    <View style={styles.container}>
      <Header
        title="Orders"
        subtitle={`Sales & Fulfillment • ${selectedStore?.name || 'No Store'}`}
        showStoreSelector
        storeName={selectedStore?.name}
        onStorePress={() => setShowStoreModal(true)}
      />

      {/* Search & Filter pills */}
      <View style={styles.filterBar}>
        <Input
          placeholder="Search by customer or order ID..."
          leftIcon="search-outline"
          value={search}
          onChangeText={setSearch}
          containerStyle={styles.searchInput}
        />

        <View style={styles.filterPillsRow}>
          {(['ALL', 'PENDING', 'PAID', 'FULFILLED'] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterPill,
                statusFilter === filter && styles.activeFilterPill,
              ]}
              onPress={() => setStatusFilter(filter)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  statusFilter === filter && styles.activeFilterPillText,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.primaryLight}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="receipt-outline"
              title="No Orders Found"
              description={
                search
                  ? `No orders matching "${search}".`
                  : 'No customer orders have been received for this store yet.'
              }
            />
          ) : undefined
        }
        renderItem={({ item }: { item: Order }) => {
          const itemCount =
            item.items?.reduce((acc, curr) => acc + curr.quantity, 0) ||
            item.items?.length ||
            1;

          return (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            >
              <Card style={styles.orderCard}>
                <View style={styles.topRow}>
                  <View style={styles.orderNumRow}>
                    <Text style={styles.orderId}>
                      #{item.id.slice(-6).toUpperCase()}
                    </Text>
                    <Text style={styles.dateText}>
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <Badge label={item.status} size="sm" />
                </View>

                <View style={styles.middleRow}>
                  <View style={styles.customerBox}>
                    <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.customerName}>
                      {item.customerName || item.customerEmail}
                    </Text>
                  </View>
                  <Text style={styles.amountText}>
                    {currencySymbol}
                    {item.totalAmount.toFixed(2)}
                  </Text>
                </View>

                <View style={styles.bottomRow}>
                  <Text style={styles.itemSummary}>
                    {itemCount} item(s) •{' '}
                    {item.fulfillment?.status || 'UNFULFILLED'}
                  </Text>
                  <View style={styles.chevronRow}>
                    <Text style={styles.viewDetailsText}>View Details</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={14}
                      color={colors.primaryLight}
                    />
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          );
        }}
      />

      <StoreSelectorModal
        visible={showStoreModal}
        onClose={() => setShowStoreModal(false)}
        onCreateStore={() => navigation.navigate('CreateStore')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  searchInput: {
    marginBottom: spacing.xs,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  filterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilterPill: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeFilterPillText: {
    color: colors.white,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  orderCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  orderNumRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginRight: spacing.sm,
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  middleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.xs,
  },
  customerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: 6,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs + 2,
    paddingTop: spacing.xs + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemSummary: {
    fontSize: 12,
    color: colors.textMuted,
  },
  chevronRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryLight,
    marginRight: 2,
  },
});
