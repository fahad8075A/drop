import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { catalogService } from '../../services/catalog.service';

export const AddProductScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { selectedStoreId, selectedStore } = useAuth();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('39.99');
  const [supplierCost, setSupplierCost] = useState('12.50');
  const [sku, setSku] = useState('');
  const [inventoryCount, setInventoryCount] = useState('100');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleTitleChange = (text: string) => {
    setTitle(text);
    const autoSlug = text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(autoSlug);
    if (!sku) {
      setSku(`DP-${autoSlug.slice(0, 6).toUpperCase()}-01`);
    }
  };

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedStoreId) throw new Error('No store selected');
      return catalogService.createProduct(selectedStoreId, {
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim() || 'Premium quality dropshipped product with guaranteed fast shipping.',
        price: parseFloat(price) || 0,
        supplierCost: parseFloat(supplierCost) || 0,
        sku: sku.trim() || undefined,
        inventoryCount: parseInt(inventoryCount, 10) || 0,
        status: 'ACTIVE',
        images: imageUrl ? [imageUrl.trim()] : [],
      });
    },
    onSuccess: (newProduct) => {
      queryClient.invalidateQueries({ queryKey: ['products', selectedStoreId] });
      Alert.alert('Product Created', `"${newProduct.title}" added to ${selectedStore?.name}.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to create product. Check all fields.');
    },
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      setErrorMessage('Product title is required.');
      return;
    }
    if (slug.length < 2) {
      setErrorMessage('Product slug must be at least 2 characters.');
      return;
    }
    if (parseFloat(price) <= 0) {
      setErrorMessage('Price must be greater than 0.');
      return;
    }
    setErrorMessage(null);
    createMutation.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title="Add Product"
        subtitle={`Listing in ${selectedStore?.name || 'Store'}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          <Input
            label="Product Title"
            placeholder="e.g. Ergonomic Smart Watch"
            value={title}
            onChangeText={handleTitleChange}
          />

          <Input
            label="Product Slug"
            placeholder="e.g. ergonomic-smart-watch"
            value={slug}
            onChangeText={(text) => setSlug(text.toLowerCase())}
            autoCapitalize="none"
          />

          <Input
            label="Description"
            placeholder="Detailed features, dimensions, material..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: spacing.sm }}>
              <Input
                label="Selling Price ($)"
                placeholder="49.99"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Supplier Cost ($)"
                placeholder="15.00"
                value={supplierCost}
                onChangeText={setSupplierCost}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: spacing.sm }}>
              <Input
                label="SKU Code"
                placeholder="DP-SKU-001"
                value={sku}
                onChangeText={setSku}
                autoCapitalize="characters"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Initial Stock"
                placeholder="50"
                value={inventoryCount}
                onChangeText={setInventoryCount}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <Input
            label="Image URL"
            placeholder="https://..."
            value={imageUrl}
            onChangeText={setImageUrl}
            autoCapitalize="none"
          />

          <Button
            title="Publish Product to Catalog"
            onPress={handleSubmit}
            loading={createMutation.isPending}
            style={{ marginTop: spacing.md }}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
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
  card: {
    backgroundColor: colors.card,
  },
  row: {
    flexDirection: 'row',
  },
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
  },
});

