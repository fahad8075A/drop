import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';
import { Header } from '../../components/common/Header';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { StoreRendererMobile } from '../../components/storefront/StoreRendererMobile';
import { aiService, GeneratedStoreConfig } from '../../services/ai.service';
import { RootStackParamList } from '../../types/navigation';
import { useAuth } from '../../context/AuthContext';

type StoreStudioRouteProp = RouteProp<RootStackParamList, 'StoreStudio'>;

const SUGGESTED_MODIFICATIONS = [
  'Change the primary color to emerald green',
  'Add a 25% discount flash sale promo banner',
  'Make the hero headline punchy and modern',
  'Switch theme to sleek obsidian dark mode',
  'Add free worldwide shipping above $75 announcement',
];

export const StoreStudioScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<StoreStudioRouteProp>();
  const { refreshUserData } = useAuth();

  const initialConfig = route.params?.config;
  const storeId = route.params?.storeId;

  const [storeConfig, setStoreConfig] = useState<GeneratedStoreConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<'preview' | 'assistant' | 'theme'>('preview');

  // AI Assistant Chat State
  const [chatPrompt, setChatPrompt] = useState('');
  const [isModifying, setIsModifying] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Your store "${storeConfig?.brand?.name || 'DropPilot Store'}" has been generated! You can tell me to modify colors, update headlines, add discount banners, or reorganize sections.`,
    },
  ]);

  // Save / Publish State
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccessData, setPublishSuccessData] = useState<{ url: string; slug: string } | null>(null);

  if (!storeConfig) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
        <Text style={styles.emptyTitle}>No Store Configuration Loaded</Text>
        <Button title="Go Back to Copilot" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const handleAiModify = async (customPrompt?: string) => {
    const promptToSend = (customPrompt || chatPrompt).trim();
    if (!promptToSend) return;

    setChatPrompt('');
    setIsModifying(true);
    setChatHistory((prev) => [...prev, { role: 'user', text: promptToSend }]);

    try {
      const result = await aiService.modifyStore({
        prompt: promptToSend,
        currentConfig: storeConfig,
        storeId,
      });

      setStoreConfig(result.updatedConfig);
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: result.changesSummary || 'Updated storefront configuration successfully.',
        },
      ]);
    } catch (err: any) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Could not apply modification: ${err?.message || 'Please try another instruction.'}`,
        },
      ]);
    } finally {
      setIsModifying(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      await aiService.saveOrPublishStore({
        storeId,
        name: storeConfig.brand.name,
        slug: storeConfig.brand.slug,
        config: storeConfig,
        products: storeConfig.sampleProducts,
        publishNow: false,
      });
      await refreshUserData();
      Alert.alert(
        'Draft Saved',
        `Store draft for "${storeConfig.brand.name}" has been saved. Your changes remain isolated until publication.`
      );
    } catch (err: any) {
      Alert.alert('Save Failed', err?.message || 'Failed to save store draft.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishLive = async () => {
    setIsPublishing(true);
    try {
      const result = await aiService.saveOrPublishStore({
        storeId,
        name: storeConfig.brand.name,
        slug: storeConfig.brand.slug,
        config: storeConfig,
        products: storeConfig.sampleProducts,
        publishNow: true,
      });
      await refreshUserData();
      setPublishSuccessData({
        url: result.publicUrl || `https://droppilot.com/store/${result.slug}`,
        slug: result.slug,
      });
    } catch (err: any) {
      Alert.alert('Publish Failed', err?.message || 'Failed to publish store live.');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Studio Header */}
      <Header
        title={storeConfig.brand.name}
        subtitle={`/${storeConfig.brand.slug}`}
        onBack={() => navigation.goBack()}
        rightAction={
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.saveDraftBtn]}
              onPress={handleSaveDraft}
              disabled={isSaving || isPublishing}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <Text style={styles.saveDraftBtnText}>Save</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.publishBtn]}
              onPress={handlePublishLive}
              disabled={isSaving || isPublishing}
            >
              {isPublishing ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <>
                  <Ionicons name="cloud-upload" size={13} color={colors.white} />
                  <Text style={styles.publishBtnText}>Publish</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        }
      />

      {/* Sub-navigation Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'preview' && styles.tabItemActive]}
          onPress={() => setActiveTab('preview')}
        >
          <Ionicons
            name="phone-portrait-outline"
            size={16}
            color={activeTab === 'preview' ? colors.primaryIndigo : colors.textMuted}
          />
          <Text style={[styles.tabText, activeTab === 'preview' && styles.tabTextActive]}>
            Storefront
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'assistant' && styles.tabItemActive]}
          onPress={() => setActiveTab('assistant')}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={16}
            color={activeTab === 'assistant' ? colors.primaryIndigo : colors.textMuted}
          />
          <Text style={[styles.tabText, activeTab === 'assistant' && styles.tabTextActive]}>
            Copilot Chat
          </Text>
          <View style={styles.sparkleDot} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'theme' && styles.tabItemActive]}
          onPress={() => setActiveTab('theme')}
        >
          <Ionicons
            name="color-palette-outline"
            size={16}
            color={activeTab === 'theme' ? colors.primaryIndigo : colors.textMuted}
          />
          <Text style={[styles.tabText, activeTab === 'theme' && styles.tabTextActive]}>
            Theme & Palette
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      {activeTab === 'preview' && (
        <View style={styles.previewContainer}>
          <StoreRendererMobile config={storeConfig} />
        </View>
      )}

      {activeTab === 'assistant' && (
        <View style={styles.assistantContainer}>
          <ScrollView contentContainerStyle={styles.chatScroll} showsVerticalScrollIndicator={false}>
            {chatHistory.map((msg, idx) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <View
                  key={idx}
                  style={[
                    styles.chatBubble,
                    isAssistant ? styles.assistantBubble : styles.userBubble,
                  ]}
                >
                  {isAssistant && (
                    <View style={styles.assistantAvatar}>
                      <Ionicons name="sparkles" size={12} color={colors.accent} />
                    </View>
                  )}
                  <Text
                    style={[
                      styles.chatBubbleText,
                      isAssistant ? styles.assistantBubbleText : styles.userBubbleText,
                    ]}
                  >
                    {msg.text}
                  </Text>
                </View>
              );
            })}

            {isModifying && (
              <View style={[styles.chatBubble, styles.assistantBubble]}>
                <ActivityIndicator size="small" color={colors.accent} style={{ marginRight: 6 }} />
                <Text style={styles.assistantBubbleText}>Updating store configuration...</Text>
              </View>
            )}

            {/* Quick Suggestions */}
            <View style={styles.suggestionsBox}>
              <Text style={styles.suggestionsTitle}>Quick Refinements:</Text>
              <View style={styles.suggestionsRow}>
                {SUGGESTED_MODIFICATIONS.map((sug, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.suggestionChip}
                    onPress={() => handleAiModify(sug)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="bulb-outline" size={12} color={colors.primaryIndigo} />
                    <Text style={styles.suggestionChipText}>{sug}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Chat Input Bar */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.chatInput}
              placeholder="Tell Copilot what to change..."
              placeholderTextColor={colors.textMuted}
              value={chatPrompt}
              onChangeText={setChatPrompt}
              onSubmitEditing={() => handleAiModify()}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                !chatPrompt.trim() && styles.sendBtnDisabled,
              ]}
              onPress={() => handleAiModify()}
              disabled={!chatPrompt.trim() || isModifying}
            >
              <Ionicons name="arrow-up" size={18} color={colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {activeTab === 'theme' && (
        <ScrollView contentContainerStyle={styles.themeScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.themeCard}>
            <Text style={styles.themeSectionTitle}>Primary Color</Text>
            <Text style={styles.themeSectionSub}>Used for headers, announcement bar, and primary text</Text>
            <View style={styles.colorsGrid}>
              {['#0F172A', '#4F46E5', '#064E3B', '#3E2723', '#0B1020', '#1E293B'].map((hex) => (
                <TouchableOpacity
                  key={hex}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: hex },
                    storeConfig.theme.primaryColor.toUpperCase() === hex.toUpperCase() && styles.colorSwatchActive,
                  ]}
                  onPress={() => {
                    setStoreConfig({
                      ...storeConfig,
                      theme: { ...storeConfig.theme, primaryColor: hex },
                    });
                  }}
                />
              ))}
            </View>
          </View>

          <View style={styles.themeCard}>
            <Text style={styles.themeSectionTitle}>Accent & Button Color</Text>
            <Text style={styles.themeSectionSub}>Used for checkout buttons, sale badges, and highlight pills</Text>
            <View style={styles.colorsGrid}>
              {['#635BFF', '#E11D48', '#10B981', '#F59E0B', '#06B6D4', '#EC4899'].map((hex) => (
                <TouchableOpacity
                  key={hex}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: hex },
                    storeConfig.theme.accentColor.toUpperCase() === hex.toUpperCase() && styles.colorSwatchActive,
                  ]}
                  onPress={() => {
                    setStoreConfig({
                      ...storeConfig,
                      theme: { ...storeConfig.theme, accentColor: hex },
                    });
                  }}
                />
              ))}
            </View>
          </View>

          <View style={styles.themeCard}>
            <Text style={styles.themeSectionTitle}>Store Details</Text>
            <Text style={styles.themeLabel}>Store Name</Text>
            <TextInput
              style={styles.fieldInput}
              value={storeConfig.brand.name}
              onChangeText={(text) =>
                setStoreConfig({
                  ...storeConfig,
                  brand: { ...storeConfig.brand, name: text },
                  header: { ...storeConfig.header, logoText: text },
                })
              }
            />

            <Text style={styles.themeLabel}>Tagline</Text>
            <TextInput
              style={styles.fieldInput}
              value={storeConfig.brand.tagline}
              onChangeText={(text) =>
                setStoreConfig({
                  ...storeConfig,
                  brand: { ...storeConfig.brand, tagline: text },
                })
              }
            />

            <Text style={styles.themeLabel}>Announcement Bar Text</Text>
            <TextInput
              style={styles.fieldInput}
              value={storeConfig.header.announcementText}
              onChangeText={(text) =>
                setStoreConfig({
                  ...storeConfig,
                  header: { ...storeConfig.header, announcementText: text },
                })
              }
            />
          </View>
        </ScrollView>
      )}

      {/* Publish Live Success Modal */}
      <Modal visible={!!publishSuccessData} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successModalCard}>
            <View style={styles.successIconBadge}>
              <Ionicons name="checkmark-done" size={32} color={colors.success} />
            </View>

            <Text style={styles.successTitle}>Store Published Live!</Text>
            <Text style={styles.successSubtitle}>
              Customers can now purchase directly from your storefront with real-time supplier order dispatching.
            </Text>

            <View style={styles.urlCard}>
              <Ionicons name="globe-outline" size={16} color={colors.primaryIndigo} />
              <Text style={styles.urlText} numberOfLines={1}>
                {publishSuccessData?.url}
              </Text>
            </View>

            <Button
              title="Done & View Fleet"
              onPress={() => {
                setPublishSuccessData(null);
                navigation.navigate('Main', { screen: 'StoresTab' });
              }}
              style={{ width: '100%' }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: spacing.md,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
  },
  saveDraftBtn: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  saveDraftBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  publishBtn: {
    backgroundColor: colors.primaryIndigo,
  },
  publishBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    position: 'relative',
  },
  tabItemActive: {
    borderBottomWidth: 2,
    borderColor: colors.primaryIndigo,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primaryIndigo,
    fontWeight: '700',
  },
  sparkleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  previewContainer: {
    flex: 1,
  },
  assistantContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  chatScroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  chatBubble: {
    maxWidth: '85%',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  chatBubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    gap: 8,
    ...shadows.sm,
  },
  assistantAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  assistantBubbleText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    flex: 1,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primaryIndigo,
  },
  userBubbleText: {
    fontSize: 13,
    color: colors.white,
    lineHeight: 18,
  },
  suggestionsBox: {
    marginTop: spacing.md,
  },
  suggestionsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  suggestionChipText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  chatInput: {
    flex: 1,
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.textPrimary,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryIndigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  themeScroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  themeCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  themeSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  themeSectionSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  colorsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchActive: {
    borderColor: colors.primaryIndigo,
    transform: [{ scale: 1.1 }],
  },
  themeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  fieldInput: {
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  successModalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  successIconBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  successTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  successSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: spacing.lg,
    lineHeight: 17,
  },
  urlCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
    marginBottom: spacing.xl,
  },
  urlText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryIndigo,
    flex: 1,
  },
});
