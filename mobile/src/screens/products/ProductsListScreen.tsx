import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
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
import { catalogService } from '../../services/catalog.service';
import { RootStackParamList } from '../../types/navigation';
import { Product } from '../../types/product';

export const ProductsListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedStore, selectedStoreId } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DRAFT'>('ALL');
  const [showStoreModal, setShowStoreModal] = useState(false);

  const {
    data: products = [],
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['products', selectedStoreId, search, statusFilter],
    queryFn: () => {
      if (!selectedStoreId) return Promise.resolve([]);
      return catalogService.listProducts(selectedStoreId, {
        search: search.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });
    },
    enabled: !!selectedStoreId,
  });

  const currencySymbol = selectedStore?.currency === 'EUR' ? '€' : '$';

  return (
    <View style={styles.container}>
      <Header
        title="Products"
        subtitle={`Catalog • ${selectedStore?.name || 'No Store'}`}
        showStoreSelector
        storeName={selectedStore?.name}
        onStorePress={() => setShowStoreModal(true)}
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddProduct')}
          >
            <Ionicons name="add" size={20} color={colors.white} />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        }
      />

      {/* Search & Filters */}
      <View style={styles.filterBar}>
        <Input
          placeholder="Search products or SKU..."
          leftIcon="search-outline"
          value={search}
          onChangeText={setSearch}
          containerStyle={styles.searchInput}
        />

        <View style={styles.filterPillsRow}>
          {(['ALL', 'ACTIVE', 'DRAFT'] as const).map((filter) => (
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
        data={products}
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
              icon="cube-outline"
              title="No Products Found"
              description={
                search
                  ? `No matching items found for "${search}".`
                  : 'Your catalog is empty. Add your first dropshipping product with automated profit calculations.'
              }
              actionTitle="Add New Product"
              onAction={() => navigation.navigate('AddProduct')}
            />
          ) : undefined
        }
        renderItem={({ item }: { item: Product }) => {
          const mainImage =
            item.images && item.images.length > 0 ? item.images[0] : null;

          return (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
            >
              <Card style={styles.productCard}>
                <View style={styles.cardContent}>
                  {mainImage ? (
                    <Image source={{ uri: mainImage }} style={styles.thumbnail} />
                  ) : (
                    <View style={styles.placeholderThumbnail}>
                      <Ionicons name="image-outline" size={24} color={colors.textMuted} />
                    </View>
                  )}

                  <View style={styles.productInfo}>
                    <View style={styles.titleRow}>
                      <Text style={styles.title} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Badge label={item.status} size="sm" />
                    </View>

                    <Text style={styles.skuText}>SKU: {item.sku || 'N/A'}</Text>

                    <View style={styles.priceRow}>
                      <Text style={styles.price}>
                        {currencySymbol}
                        {item.price.toFixed(2)}
                      </Text>
                      {item.supplierCost && (
                        <Text style={styles.costText}>
                          Cost: {currencySymbol}
                          {item.supplierCost.toFixed(2)}
                        </Text>
                      )}
                    </View>

                    <View style={styles.footerRow}>
                      <View style={styles.inventoryBadge}>
                        <Ionicons
                          name="layers-outline"
                          size={12}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.inventoryText}>
                          {item.inventoryCount} in stock
                        </Text>
                      </View>

                      {item.profitEstimate && (
                        <View style={styles.profitBadge}>
                          <Text style={styles.profitText}>
                            +{item.profitEstimate.estimatedGrossMarginPct}% Margin
                          </Text>
                        </View>
                      )}
                    </View>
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.md,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.white,
    marginLeft: 2,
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
  productCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    backgroundColor: colors.cardSecondary,
  },
  placeholderThumbnail: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    backgroundColor: colors.cardSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.xs,
  },
  skuText: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginRight: spacing.sm,
  },
  costText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  inventoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  profitBadge: {
    backgroundColor: colors.successBg,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: borderRadius.xs,
  },
  profitText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.success,
  },
});
