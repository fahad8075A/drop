import React, { useState } from 'react';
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
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { storesService } from '../../services/stores.service';
import { RootStackParamList } from '../../types/navigation';

export const StoreDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'StoreDetail'>>();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { storeId } = route.params;

  const [isEditing, setIsEditing] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [currency, setCurrency] = useState('');

  const { data: store, isLoading } = useQuery({
    queryKey: ['store', storeId],
    queryFn: async () => {
      const data = await storesService.getStore(storeId);
      setStoreName(data.name);
      setCurrency(data.currency);
      return data;
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => storesService.publishStore(storeId),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['store', storeId] });
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      Alert.alert('Store Published', 'Your storefront is now live and accessible to worldwide buyers!');
    },
    onError: (err: any) => {
      Alert.alert('Publish Failed', err.message || 'Unable to publish store.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => storesService.updateStore(storeId, { name: storeName, currency }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store', storeId] });
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      setIsEditing(false);
      Alert.alert('Success', 'Store configuration successfully saved.');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err.message || 'Could not update store.');
    },
  });

  if (isLoading || !store) {
    return (
      <View style={styles.container}>
        <Header title="Store Details" onBack={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.textSecondary }}>Loading store profile...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title={store.name}
        subtitle="Tenant Storefront Settings"
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Ionicons
              name={isEditing ? 'close-circle-outline' : 'create-outline'}
              size={22}
              color={colors.primaryLight}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status Card */}
        <Card style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View>
              <Text style={styles.statusLabel}>Storefront Status</Text>
              <Text style={styles.storeDomain}>
                {store.slug}.droppilot.store
              </Text>
            </View>
            <Badge label={store.status} />
          </View>

          {store.status !== 'PUBLISHED' && (
            <Button
              title="Publish Storefront"
              variant="primary"
              icon={<Ionicons name="rocket-outline" size={18} color={colors.white} />}
              onPress={() => publishMutation.mutate()}
              loading={publishMutation.isPending}
              style={{ marginTop: spacing.md }}
            />
          )}
        </Card>

        {/* Configuration Card */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Store Configuration</Text>

          {isEditing ? (
            <View style={{ marginTop: spacing.md }}>
              <Input
                label="Store Name"
                value={storeName}
                onChangeText={setStoreName}
              />
              <Input
                label="Currency Code (USD, EUR, GBP)"
                value={currency}
                onChangeText={setCurrency}
                autoCapitalize="characters"
              />
              <Button
                title="Save Changes"
                onPress={() => updateMutation.mutate()}
                loading={updateMutation.isPending}
                style={{ marginTop: spacing.sm }}
              />
            </View>
          ) : (
            <View style={styles.metaList}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Identifier (Store ID)</Text>
                <Text style={styles.metaVal}>{store.id}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Subdomain Slug</Text>
                <Text style={styles.metaVal}>{store.slug}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Store Currency</Text>
                <Text style={styles.metaVal}>{store.currency}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Default Locale</Text>
                <Text style={styles.metaVal}>{store.locale}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Template ID</Text>
                <Text style={styles.metaVal}>{store.templateId || 'minimal-modern'}</Text>
              </View>
            </View>
          )}
        </Card>

        {/* Quick Product Navigation */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Catalog & Inventory</Text>
          <Text style={styles.sectionDesc}>
            Manage and sync products tailored specifically to {store.name}.
          </Text>

          <Button
            title="Manage Store Products"
            variant="secondary"
            icon={<Ionicons name="cube-outline" size={18} color={colors.textPrimary} />}
            onPress={() => (navigation as any).navigate('ProductsTab')}
            style={{ marginTop: spacing.md }}
          />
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  editBtn: {
    padding: spacing.xs,
  },
  statusCard: {
    marginBottom: spacing.md,
  },
  statusHeader: {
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
  storeDomain: {
    fontSize: 16,
    fontWeight: '700',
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
  },
  sectionDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  metaList: {
    marginTop: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});

