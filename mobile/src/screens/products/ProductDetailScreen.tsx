import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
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
import { Input } from '../../components/common/Input';
import { catalogService } from '../../services/catalog.service';
import { RootStackParamList } from '../../types/navigation';

export const ProductDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'ProductDetail'>>();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { selectedStoreId, selectedStore } = useAuth();
  const { productId } = route.params;

  const [isEditing, setIsEditing] = useState(false);
  const [price, setPrice] = useState('');
  const [inventory, setInventory] = useState('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', selectedStoreId, productId],
    queryFn: async () => {
      if (!selectedStoreId) throw new Error('No store selected');
      const data = await catalogService.getProduct(selectedStoreId, productId);
      setPrice(data.price.toString());
      setInventory(data.inventoryCount.toString());
      return data;
    },
    enabled: !!selectedStoreId,
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!selectedStoreId) throw new Error('No store selected');
      return catalogService.updateProduct(selectedStoreId, productId, {
        price: parseFloat(price) || 0,
        inventoryCount: parseInt(inventory, 10) || 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', selectedStoreId, productId] });
      queryClient.invalidateQueries({ queryKey: ['products', selectedStoreId] });
      setIsEditing(false);
      Alert.alert('Updated', 'Product pricing and stock updated successfully.');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err.message || 'Could not update product.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => {
      if (!selectedStoreId) throw new Error('No store selected');
      return catalogService.deleteProduct(selectedStoreId, productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', selectedStoreId] });
      Alert.alert('Deleted', 'Product removed from store catalog.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (err: any) => {
      Alert.alert('Delete Failed', err.message || 'Could not delete product.');
    },
  });

  const confirmDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product?.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate() },
      ]
    );
  };

  const currencySymbol = selectedStore?.currency === 'EUR' ? '€' : '$';

  if (isLoading || !product) {
    return (
      <View style={styles.container}>
        <Header title="Product Details" onBack={() => navigation.goBack()} />
        <View style={styles.loadingBox}>
          <Text style={{ color: colors.textSecondary }}>Loading product...</Text>
        </View>
      </View>
    );
  }

  const mainImage = product.images && product.images.length > 0 ? product.images[0] : null;
  const profit = product.profitEstimate;

  return (
    <View style={styles.container}>
      <Header
        title="Product Details"
        subtitle={selectedStore?.name}
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)} style={styles.iconBtn}>
            <Ionicons
              name={isEditing ? 'close-circle-outline' : 'create-outline'}
              size={22}
              color={colors.primaryLight}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Main Image */}
        {mainImage ? (
          <Image source={{ uri: mainImage }} style={styles.bannerImage} />
        ) : (
          <View style={styles.placeholderBanner}>
            <Ionicons name="image-outline" size={48} color={colors.textMuted} />
          </View>
        )}

        <View style={styles.headerInfo}>
          <View style={styles.titleStatusRow}>
            <Text style={styles.productTitle}>{product.title}</Text>
            <Badge label={product.status} />
          </View>
          <Text style={styles.skuText}>SKU: {product.sku || 'N/A'}</Text>
        </View>

        {/* Pricing & Margin breakdown */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Financial Breakdown & Profit</Text>

          {isEditing ? (
            <View style={{ marginTop: spacing.md }}>
              <Input
                label="Selling Price ($)"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
              <Input
                label="Inventory Stock Count"
                value={inventory}
                onChangeText={setInventory}
                keyboardType="number-pad"
              />
              <Button
                title="Save Product Changes"
                onPress={() => updateMutation.mutate()}
                loading={updateMutation.isPending}
                style={{ marginTop: spacing.xs }}
              />
            </View>
          ) : (
            <View style={styles.breakdownList}>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Retail Selling Price</Text>
                <Text style={styles.breakdownValueBold}>
                  {currencySymbol}
                  {product.price.toFixed(2)}
                </Text>
              </View>

              {product.supplierCost && (
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Supplier Wholesale Cost</Text>
                  <Text style={styles.breakdownValue}>
                    {currencySymbol}
                    {product.supplierCost.toFixed(2)}
                  </Text>
                </View>
              )}

              {profit && (
                <>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Estimated Gateway Fee (2.9% + $0.30)</Text>
                    <Text style={styles.breakdownValue}>
                      {currencySymbol}
                      {profit.estimatedPaymentFee.toFixed(2)}
                    </Text>
                  </View>
                  <View style={[styles.breakdownRow, styles.highlightRow]}>
                    <Text style={styles.netProfitLabel}>Estimated Net Profit</Text>
                    <Text style={styles.netProfitValue}>
                      {currencySymbol}
                      {profit.estimatedNetProfit.toFixed(2)} ({profit.estimatedNetMarginPct}%)
                    </Text>
                  </View>
                </>
              )}
            </View>
          )}
        </Card>

        {/* Description Card */}
        {product.description && (
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Product Description</Text>
            <Text style={styles.descriptionText}>{product.description}</Text>
          </Card>
        )}

        {/* Inventory Card */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Inventory & Fulfillment</Text>
          <View style={styles.inventoryInfoRow}>
            <View style={styles.stockStatus}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={product.inventoryCount > 0 ? colors.success : colors.danger}
              />
              <Text style={styles.stockStatusText}>
                {product.inventoryCount > 0 ? 'In Stock & Synchronized' : 'Out of Stock'}
              </Text>
            </View>
            <Text style={styles.stockCountText}>{product.inventoryCount} units</Text>
          </View>
        </Card>

        {/* Danger Zone: Delete Product */}
        <Button
          title="Delete Product from Store"
          variant="danger"
          icon={<Ionicons name="trash-outline" size={18} color={colors.white} />}
          onPress={confirmDelete}
          loading={deleteMutation.isPending}
          style={{ marginTop: spacing.lg }}
        />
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
  iconBtn: {
    padding: spacing.xs,
  },
  bannerImage: {
    width: '100%',
    height: 240,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.cardSecondary,
  },
  placeholderBanner: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.cardSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  titleStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  skuText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  breakdownList: {
    marginTop: spacing.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  breakdownLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  breakdownValue: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  breakdownValueBold: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  highlightRow: {
    borderBottomWidth: 0,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
  netProfitLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.success,
  },
  netProfitValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.success,
  },
  descriptionText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  inventoryInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  stockStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockStatusText: {
    fontSize: 13,
    color: colors.textPrimary,
    marginLeft: spacing.xs,
  },
  stockCountText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});

