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
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { storesService } from '../../services/stores.service';
import { useAuth } from '../../context/AuthContext';

export const CreateStoreScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { selectStore, refreshUserData } = useAuth();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      storesService.createStore({
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        currency: currency.trim().toUpperCase(),
        locale: 'en-US',
      }),
    onSuccess: async (newStore) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      await refreshUserData();
      await selectStore(newStore.id);
      Alert.alert('Store Created', `"${newStore.name}" is now ready!`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to create store. Please check slug uniqueness.');
    },
  });

  const handleNameChange = (text: string) => {
    setName(text);
    // Auto-generate slug from name if not manually modified
    const generatedSlug = text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(generatedSlug);
  };

  const handleCreate = () => {
    if (!name.trim()) {
      setErrorMessage('Store name is required.');
      return;
    }
    if (slug.length < 3) {
      setErrorMessage('Store slug must be at least 3 characters.');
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
        title="Create Store"
        subtitle="Launch a new multi-tenant storefront"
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
            label="Storefront Brand Name"
            placeholder="e.g. Lumix Studio"
            value={name}
            onChangeText={handleNameChange}
          />

          <Input
            label="Subdomain Slug"
            placeholder="e.g. lumix"
            value={slug}
            onChangeText={(text) => setSlug(text.toLowerCase())}
            autoCapitalize="none"
            helper={`Live URL will be: ${slug || 'yourstore'}.droppilot.store`}
          />

          <Input
            label="Base Currency"
            placeholder="USD"
            value={currency}
            onChangeText={(text) => setCurrency(text.toUpperCase())}
            autoCapitalize="characters"
          />

          <Button
            title="Create & Initialize Store"
            onPress={handleCreate}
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
  },
  card: {
    backgroundColor: colors.card,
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

