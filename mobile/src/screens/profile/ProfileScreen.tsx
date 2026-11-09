import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ServerConfigModal } from '../../components/common/ServerConfigModal';
import { RootStackParamList } from '../../types/navigation';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, stores, subscription, logout } = useAuth();
  const [showServerModal, setShowServerModal] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to end your current DropPilot merchant session?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  const triggerTestNotification = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 New DropPilot Order Received!',
          body: 'Order #DP-9821 for $149.00 has been placed and is ready for fulfillment.',
          sound: true,
        },
        trigger: null, // deliver immediately
      });
      Alert.alert('Notification Dispatched', 'Test order notification has been sent to your device status bar.');
    } catch (err: any) {
      Alert.alert('Push Alert', 'Order alert simulation: $149.00 sale received.');
    }
  };

  const planName = subscription?.plan?.name || 'Growth Pro';
  const planStatus = subscription?.status || 'ACTIVE';

  return (
    <View style={styles.container}>
      <Header title="Account & Settings" subtitle="Merchant profile & subscriptions" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User Profile Card */}
        <Card style={styles.userCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'DP'}
              </Text>
            </View>
            <View style={styles.userInfoCol}>
              <Text style={styles.userName}>{user?.name || 'Merchant'}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
              <View style={styles.badgeRow}>
                <Badge label={user?.role || 'USER'} size="sm" />
                <Text style={styles.storeCountText}>
                  {stores.length} store(s) connected
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Subscription Plan Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.subHeader}>
            <View>
              <Text style={styles.sectionTitle}>SaaS Subscription</Text>
              <Text style={styles.subPlanTitle}>{planName}</Text>
            </View>
            <Badge label={planStatus} />
          </View>

          <Text style={styles.subDesc}>
            Access to multi-tenant store generator, real-time supplier sync, and low transaction fees.
          </Text>

          <Button
            title="Manage Subscription Plans"
            variant="outline"
            icon={<Ionicons name="card-outline" size={18} color={colors.textPrimary} />}
            onPress={() => navigation.navigate('Subscription')}
            style={{ marginTop: spacing.md }}
          />
        </Card>

        {/* Settings & Tools */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Application & Developer</Text>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowServerModal(true)}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="server-outline" size={20} color={colors.primaryLight} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingTitle}>Server Endpoint Configuration</Text>
              <Text style={styles.settingDesc}>
                Set backend IP for Expo Go physical device testing
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={triggerTestNotification}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="notifications-outline" size={20} color={colors.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingTitle}>Test Order Push Notification</Text>
              <Text style={styles.settingDesc}>
                Send simulated order alert to this device
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </Card>

        {/* Sign Out Button */}
        <Button
          title="Sign Out"
          variant="secondary"
          icon={<Ionicons name="log-out-outline" size={18} color={colors.danger} />}
          textStyle={{ color: colors.danger }}
          onPress={handleLogout}
          style={{ marginTop: spacing.md }}
        />

        <Text style={styles.versionFooter}>
          DropPilot Mobile v1.0.0 • Connected to Express REST API
        </Text>
      </ScrollView>

      <ServerConfigModal
        visible={showServerModal}
        onClose={() => setShowServerModal(false)}
      />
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
  userCard: {
    marginBottom: spacing.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
  },
  userInfoCol: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  userEmail: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  storeCountText: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subPlanTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryLight,
    marginTop: 2,
  },
  subDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.cardSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  settingDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  versionFooter: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});

