import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { storesService } from '../../services/stores.service';
import { aiService } from '../../services/ai.service';
import { RootStackParamList } from '../../types/navigation';
import { Store } from '../../types/store';

export const StoresListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedStoreId, selectStore } = useAuth();
  const [openingAiId, setOpeningAiId] = React.useState<string | null>(null);

  const {
    data: stores = [],
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['stores'],
    queryFn: () => storesService.listStores(),
  });

  const handleOpenAiForStore = async (store: Store) => {
    setOpeningAiId(store.id);
    try {
      const existingTheme = await aiService.getStoreTheme(store.id);
      if (existingTheme) {
        navigation.navigate('StoreStudio', {
          config: existingTheme,
          storeId: store.id,
        });
      } else {
        // Generate baseline theme for this store
        const generated = await aiService.generateStore({
          prompt: `Build a modern ecommerce dropshipping storefront named ${store.name}`,
          storeName: store.name,
        });
        navigation.navigate('StoreStudio', {
          config: generated,
          storeId: store.id,
        });
      }
    } catch (e: any) {
      Alert.alert('Store Studio', e?.message || 'Failed to open store theme studio.');
    } finally {
      setOpeningAiId(null);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Store Fleet"
        subtitle="Multi-tenant storefront network"
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('CreateStore')}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color={colors.white} />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        }
      />

      <FlatList
        data={stores}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            tintColor={colors.primaryIndigo}
            colors={[colors.primaryIndigo]}
          />
        }
        ListHeaderComponent={
          stores.length > 0 ? (
            <View style={styles.fleetSummaryCard}>
              <View style={styles.fleetHeader}>
                <View>
                  <Text style={styles.fleetPretitle}>Global Store Network</Text>
                  <Text style={styles.fleetTitle}>Fleet Overview</Text>
                </View>
                <Badge label={`${stores.length} Integrations`} variant="primary" size="sm" />
              </View>
              <Text style={styles.fleetSub}>
                Manage domain mappings, theme customization with Copilot AI, catalog synchronization, and live publication.
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="storefront-outline"
              title="No Stores Configured"
              description="Create your first dropshipping storefront or let Copilot AI synthesize one for you."
              actionTitle="Build with Copilot AI"
              onAction={() => navigation.navigate('CopilotHome')}
            />
          ) : (
            <ActivityIndicator size="large" color={colors.primaryIndigo} style={{ marginTop: 40 }} />
          )
        }
        renderItem={({ item, index }: { item: Store; index: number }) => {
          const isActive = item.id === selectedStoreId;
          const initials = item.name.substring(0, 2).toUpperCase();
          const isOpeningAi = openingAiId === item.id;

          return (
            <Card style={styles.storeCard}>
              <View style={styles.topRow}>
                <View style={styles.storeMain}>
                  <View style={[styles.avatarBox, isActive && styles.avatarBoxActive]}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                  <View style={styles.nameCol}>
                    <View style={styles.nameBadgeRow}>
                      <Text style={styles.storeName}>{item.name}</Text>
                      {isActive && (
                        <View style={styles.activeDotBadge}>
                          <View style={styles.greenDot} />
                          <Text style={styles.activeDotText}>Active</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.storeUrl}>droppilot.com/store/{item.slug}</Text>
                  </View>
                </View>

                <Badge label={item.status} size="sm" />
              </View>

              <View style={styles.detailsRow}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Currency</Text>
                  <Text style={styles.metaValue}>{item.currency}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Locale</Text>
                  <Text style={styles.metaValue}>{item.locale}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Weekly Trend</Text>
                  <Text style={[styles.metaValue, { color: colors.successText }]}>
                    +{12 + index * 4}%
                  </Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                <Button
                  title={isActive ? 'Selected' : 'Select'}
                  variant={isActive ? 'outline' : 'secondary'}
                  size="sm"
                  onPress={() => selectStore(item.id)}
                  style={{ flex: 1, marginRight: spacing.xs + 2 }}
                />

                <Button
                  title="Configure"
                  variant="secondary"
                  size="sm"
                  onPress={() => navigation.navigate('StoreDetail', { storeId: item.id })}
                  style={{ flex: 1, marginRight: spacing.xs + 2 }}
                />

                <TouchableOpacity
                  style={styles.aiStudioBtn}
                  onPress={() => handleOpenAiForStore(item)}
                  disabled={isOpeningAi}
                  activeOpacity={0.8}
                >
                  {isOpeningAi ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <>
                      <Ionicons name="sparkles" size={13} color={colors.white} />
                      <Text style={styles.aiStudioBtnText}>Copilot</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </Card>
          );
        }}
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
    gap: 4,
    backgroundColor: colors.primaryIndigo,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.md,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  fleetSummaryCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
    ...shadows.sm,
  },
  fleetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  fleetPretitle: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fleetTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -0.3,
    marginTop: 2,
  },
  fleetSub: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
    marginTop: spacing.xs,
  },
  storeCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  storeMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarBox: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarBoxActive: {
    backgroundColor: colors.primaryIndigo,
  },
  avatarText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '900',
  },
  nameCol: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  storeName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  activeDotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  greenDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.success,
  },
  activeDotText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.successText,
    textTransform: 'uppercase',
  },
  storeUrl: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.sm + 2,
    justifyContent: 'space-around',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiStudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.primaryIndigo,
    paddingVertical: spacing.xs + 3,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  aiStudioBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
});
