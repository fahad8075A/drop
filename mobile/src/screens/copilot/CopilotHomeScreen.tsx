import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { aiService, GeneratedStoreConfig } from '../../services/ai.service';
import { useAuth } from '../../context/AuthContext';
import { RootStackParamList } from '../../types/navigation';

const ARCHETYPE_PRESETS = [
  {
    id: 'sneakers',
    title: 'UrbanStep Sneakers',
    category: 'Footwear & Streetwear',
    icon: 'footsteps-outline',
    primary: '#0F172A',
    accent: '#E11D48',
    prompt:
      'Build a premium sneaker ecommerce store named UrbanStep. Use a black and white theme with bold typography, a full-width hero banner, featured collections, best-selling sneakers, verified customer reviews, promotional banners, and high-converting checkout.',
  },
  {
    id: 'coffee',
    title: 'Artisan Roast Coffee',
    category: 'Specialty Beverages',
    icon: 'cafe-outline',
    primary: '#3E2723',
    accent: '#D97706',
    prompt:
      'Create an artisanal specialty coffee store named Artisan Roast with a warm espresso and amber palette, single-origin bean descriptions, brewing gear, tasting notes, customer testimonials, and subscription box banners.',
  },
  {
    id: 'home',
    title: 'Nordic Living Atelier',
    category: 'Home & Living',
    icon: 'home-outline',
    primary: '#1E293B',
    accent: '#0D9488',
    prompt:
      'Design a Scandinavian minimalist home decor store named Nordic Living Atelier with clean whitespace, warm wood textures, ambient lighting catalog, interior styling tips, and high-converting cart.',
  },
  {
    id: 'tech',
    title: 'Pulse Audio Labs',
    category: 'Consumer Tech',
    icon: 'headset-outline',
    primary: '#0B1020',
    accent: '#635BFF',
    prompt:
      'Build a modern high-contrast tech store named Pulse Audio Labs with wireless noise-cancelling headphones, smart wearable gadgets, specification charts, verified reviews, and express single-click checkout.',
  },
  {
    id: 'beauty',
    title: 'Botanical Aura',
    category: 'Skincare & Wellness',
    icon: 'sparkles-outline',
    primary: '#064E3B',
    accent: '#EC4899',
    prompt:
      'Create an organic plant-based skincare brand named Botanical Aura with calming green tones, cruelty-free certification badges, serum collections, dermatologist reviews, and eco-friendly bundle discounts.',
  },
];

const GENERATION_STEPS = [
  'Analyzing ecommerce prompt & brand intent...',
  'Synthesizing color palette & typography pairing...',
  'Structuring high-converting section layouts...',
  'Curating high-margin dropshipping SKUs & imagery...',
  'Compiling responsive mobile storefront preview...',
];

const COLOR_PALETTES = [
  { label: 'Deep Indigo & Cyan', primary: '#4F46E5', accent: '#06B6D4' },
  { label: 'Obsidian & Crimson', primary: '#0F172A', accent: '#E11D48' },
  { label: 'Emerald & Gold', primary: '#064E3B', accent: '#F59E0B' },
  { label: 'Espresso & Amber', primary: '#3E2723', accent: '#D97706' },
  { label: 'Violet & Sky', primary: '#635BFF', accent: '#38BDF8' },
];

export const CopilotHomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedStore } = useAuth();

  const [prompt, setPrompt] = useState(
    'Build a premium sneaker ecommerce store named UrbanStep. Use a black and white theme with bold typography, a full-width hero banner, featured collections, best-selling sneakers, verified customer reviews, promotional banners, and high-converting checkout.'
  );
  const [storeName, setStoreName] = useState('UrbanStep Kicks');
  const [category, setCategory] = useState('Footwear & Streetwear');
  const [selectedPaletteIndex, setSelectedPaletteIndex] = useState(0);

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectPreset = (preset: (typeof ARCHETYPE_PRESETS)[0]) => {
    setPrompt(preset.prompt);
    setStoreName(preset.title);
    setCategory(preset.category);
    const palIdx = COLOR_PALETTES.findIndex(
      (p) => p.primary.toLowerCase() === preset.primary.toLowerCase()
    );
    if (palIdx >= 0) setSelectedPaletteIndex(palIdx);
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || prompt.trim().length < 5) {
      Alert.alert('Prompt Required', 'Please enter at least 5 characters describing your store concept.');
      return;
    }

    setIsGenerating(true);
    setActiveStepIndex(0);
    setErrorMessage(null);

    // Animate progress steps while API generates
    const interval = setInterval(() => {
      setActiveStepIndex((prev) => {
        if (prev < GENERATION_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 700);

    try {
      const palette = COLOR_PALETTES[selectedPaletteIndex];
      const generated = await aiService.generateStore({
        prompt: prompt.trim(),
        storeName: storeName.trim() || undefined,
        category: category.trim() || undefined,
        brandColors: {
          primary: palette.primary,
          accent: palette.accent,
        },
      });

      clearInterval(interval);
      setIsGenerating(false);

      // Navigate to interactive Store Studio
      navigation.navigate('StoreStudio', {
        config: generated,
        storeId: selectedStore?.id,
      });
    } catch (err: any) {
      clearInterval(interval);
      setIsGenerating(false);
      setErrorMessage(err?.message || 'Failed to generate store. Please check your network connection.');
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Copilot Store Builder"
        subtitle="AI Generative Commerce Engine"
        rightAction={
          <Badge label="AI ENGINE v2.4" variant="ai" size="sm" />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Banner Card */}
        <View style={styles.heroBanner}>
          <View style={styles.engineBadge}>
            <Ionicons name="sparkles" size={13} color={colors.accent} />
            <Text style={styles.engineBadgeText}>DropPilot Copilot AI</Text>
          </View>
          <Text style={styles.heroTitle}>Describe your dream store.{'\n'}Let AI build it.</Text>
          <Text style={styles.heroSubtitle}>
            Transform any niche idea into a fully customized dropshipping storefront with optimized catalog, theme colors, and checkout in seconds.
          </Text>
        </View>

        {errorMessage && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {/* Prompt Input Box */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Prompt & Concept</Text>
            <Text style={styles.charCount}>{prompt.length} chars</Text>
          </View>

          <TextInput
            style={styles.promptInput}
            multiline
            numberOfLines={4}
            value={prompt}
            onChangeText={setPrompt}
            placeholder="e.g. Build a luxury minimalist watch store with obsidian black theme, sapphire glass specs, and high-converting checkout..."
            placeholderTextColor={colors.textMuted}
          />

          {/* Quick Archetype Preset Chips */}
          <Text style={styles.subHeading}>Popular Archetype Presets:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetsRow}>
            {ARCHETYPE_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.id}
                style={[
                  styles.presetChip,
                  storeName === preset.title && styles.presetChipActive,
                ]}
                onPress={() => handleSelectPreset(preset)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={preset.icon as any}
                  size={14}
                  color={storeName === preset.title ? colors.primaryIndigo : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.presetChipText,
                    storeName === preset.title && styles.presetChipTextActive,
                  ]}
                >
                  {preset.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Brand Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Store Brand Customization</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Store Name</Text>
            <TextInput
              style={styles.textInput}
              value={storeName}
              onChangeText={setStoreName}
              placeholder="e.g. Apex Kicks"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Category / Niche</Text>
            <TextInput
              style={styles.textInput}
              value={category}
              onChangeText={setCategory}
              placeholder="e.g. Footwear & Apparel"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Theme Color Palette</Text>
            <View style={styles.palettesGrid}>
              {COLOR_PALETTES.map((pal, idx) => {
                const isSelected = selectedPaletteIndex === idx;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.paletteOption, isSelected && styles.paletteOptionActive]}
                    onPress={() => setSelectedPaletteIndex(idx)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.colorDotsRow}>
                      <View style={[styles.colorDot, { backgroundColor: pal.primary }]} />
                      <View style={[styles.colorDot, { backgroundColor: pal.accent }]} />
                    </View>
                    <Text style={[styles.paletteLabel, isSelected && styles.paletteLabelActive]}>
                      {pal.label}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={14} color={colors.primaryIndigo} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Action Button */}
        <Button
          title="Synthesize Storefront with AI"
          onPress={handleGenerate}
          variant="ai"
          size="lg"
          icon={<Ionicons name="sparkles" size={18} color={colors.white} />}
          style={styles.generateBtn}
        />

        {/* Feature Highlights */}
        <View style={styles.featuresRow}>
          <View style={styles.featureItem}>
            <Ionicons name="flash-outline" size={16} color={colors.primaryIndigo} />
            <Text style={styles.featureText}>Instant Section Synthesis</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="cube-outline" size={16} color={colors.success} />
            <Text style={styles.featureText}>High-Margin SKUs Included</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="globe-outline" size={16} color={colors.secondary} />
            <Text style={styles.featureText}>1-Click Cloud Publish</Text>
          </View>
        </View>
      </ScrollView>

      {/* Generation Progress Modal */}
      <Modal visible={isGenerating} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.progressCard}>
            <View style={styles.progressIconBadge}>
              <Ionicons name="sparkles" size={32} color={colors.primaryIndigo} />
            </View>

            <Text style={styles.progressTitle}>Building Your Storefront</Text>
            <Text style={styles.progressSubtitle}>
              Synthesizing layouts, high-margin SKUs, and checkout flow for "{storeName}"...
            </Text>

            <View style={styles.stepsList}>
              {GENERATION_STEPS.map((stepText, idx) => {
                const isDone = idx < activeStepIndex;
                const isCurrent = idx === activeStepIndex;

                return (
                  <View key={idx} style={styles.stepItemRow}>
                    <View
                      style={[
                        styles.stepDot,
                        isDone && styles.stepDotDone,
                        isCurrent && styles.stepDotCurrent,
                      ]}
                    >
                      {isDone ? (
                        <Ionicons name="checkmark" size={12} color={colors.white} />
                      ) : isCurrent ? (
                        <ActivityIndicator size="small" color={colors.white} />
                      ) : (
                        <Text style={styles.stepNumberText}>{idx + 1}</Text>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.stepItemText,
                        isDone && styles.stepItemTextDone,
                        isCurrent && styles.stepItemTextCurrent,
                      ]}
                    >
                      {stepText}
                    </Text>
                  </View>
                );
              })}
            </View>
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  heroBanner: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  engineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.accentBorder,
    marginBottom: spacing.sm,
  },
  engineBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textPrimary,
    lineHeight: 28,
    letterSpacing: -0.5,
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerBg,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.dangerText,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  charCount: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
  promptInput: {
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    textAlignVertical: 'top',
    minHeight: 90,
  },
  subHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  presetsRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presetChipActive: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primaryBorder,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  presetChipTextActive: {
    color: colors.primaryIndigo,
    fontWeight: '700',
  },
  inputGroup: {
    marginTop: spacing.md,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  textInput: {
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  palettesGrid: {
    gap: spacing.xs + 2,
  },
  paletteOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm + 2,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSecondary,
    gap: spacing.sm,
  },
  paletteOptionActive: {
    borderColor: colors.primaryIndigo,
    backgroundColor: colors.primaryBg,
  },
  colorDotsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  paletteLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    flex: 1,
  },
  paletteLabelActive: {
    color: colors.primaryIndigo,
    fontWeight: '700',
  },
  generateBtn: {
    marginBottom: spacing.lg,
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
  },
  featureItem: {
    alignItems: 'center',
    gap: 4,
  },
  featureText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  progressCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  progressIconBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  progressSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: spacing.lg,
    lineHeight: 16,
  },
  stepsList: {
    width: '100%',
    gap: spacing.md,
  },
  stepItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.cardSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: colors.success,
  },
  stepDotCurrent: {
    backgroundColor: colors.primaryIndigo,
  },
  stepNumberText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
  },
  stepItemText: {
    fontSize: 12,
    color: colors.textMuted,
    flex: 1,
  },
  stepItemTextDone: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  stepItemTextCurrent: {
    color: colors.primaryIndigo,
    fontWeight: '700',
  },
});

