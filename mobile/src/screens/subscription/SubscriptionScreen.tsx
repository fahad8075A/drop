import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { subscriptionsService } from '../../services/subscriptions.service';
import { Plan } from '../../types/subscription';

export const SubscriptionScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { refreshUserData, subscription: activeSub } = useAuth();
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>('PRO');

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ['subscriptionPlans'],
    queryFn: () => subscriptionsService.listPlans(),
  });

  const upgradeMutation = useMutation({
    mutationFn: async (planCode: string) => {
      // 1. Create checkout session
      const checkout = await subscriptionsService.createCheckout(planCode);

      // 2. Simulate Razorpay verification (or live gateway response)
      const mockPaymentId = `pay_${Date.now()}`;
      await subscriptionsService.verifyPayment({
        planCode,
        razorpay_payment_id: mockPaymentId,
        razorpay_order_id: checkout.orderId,
      });

      return checkout;
    },
    onSuccess: async (data) => {
      await refreshUserData();
      queryClient.invalidateQueries({ queryKey: ['subscriptionPlans'] });
      Alert.alert(
        'Subscription Activated!',
        `Your account has been upgraded to the ${data.name} plan via Razorpay. Enjoy higher store limits and automated supplier sync.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    },
    onError: (err: any) => {
      Alert.alert('Checkout Failed', err.message || 'Unable to complete checkout.');
    },
  });

  return (
    <View style={styles.container}>
      <Header
        title="Subscription Plans"
        subtitle="Scale your dropshipping empire"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isLoading ? (
          <View style={styles.loadingBox}>
            <Text style={{ color: colors.textSecondary }}>Loading plans...</Text>
          </View>
        ) : (
          plans.map((plan: Plan) => {
            const isCurrent = activeSub?.planId === plan.id || activeSub?.plan?.code === plan.code;
            const isSelected = selectedPlanCode === plan.code;

            return (
              <TouchableOpacity
                key={plan.id}
                activeOpacity={0.8}
                onPress={() => setSelectedPlanCode(plan.code)}
              >
                <Card
                  style={isSelected ? [styles.planCard, styles.selectedPlanCard] : styles.planCard}
                >
                  <View style={styles.planHeader}>
                    <View>
                      <Text style={styles.planName}>{plan.name}</Text>
                      <Text style={styles.planDescription}>
                        {plan.description}
                      </Text>
                    </View>
                    {isCurrent && <Badge label="CURRENT" variant="success" />}
                  </View>

                  <View style={styles.priceRow}>
                    <Text style={styles.priceAmount}>
                      ${plan.monthlyPrice.toFixed(0)}
                    </Text>
                    <Text style={styles.pricePeriod}>/ month (USD)</Text>
                  </View>

                  {/* Feature checklist */}
                  <View style={styles.featuresList}>
                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.success}
                      />
                      <Text style={styles.featureText}>
                        Up to <Text style={styles.bold}>{plan.maxStores}</Text> Active Storefronts
                      </Text>
                    </View>

                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.success}
                      />
                      <Text style={styles.featureText}>
                        Up to <Text style={styles.bold}>{plan.maxProducts}</Text> Synced Products
                      </Text>
                    </View>

                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.success}
                      />
                      <Text style={styles.featureText}>
                        {plan.supplierSync ? 'Real-time Supplier Automation' : 'Manual Supplier Export'}
                      </Text>
                    </View>

                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.success}
                      />
                      <Text style={styles.featureText}>
                        {plan.customDomains ? 'Custom SSL Domains Allowed' : 'DropPilot Subdomains'}
                      </Text>
                    </View>

                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.success}
                      />
                      <Text style={styles.featureText}>
                        {plan.maxTeamMembers} Team Collaborator(s)
                      </Text>
                    </View>
                  </View>

                  <Button
                    title={
                      isCurrent
                        ? 'Current Active Plan'
                        : upgradeMutation.isPending && isSelected
                        ? 'Processing Payment...'
                        : `Upgrade to ${plan.name}`
                    }
                    variant={isCurrent ? 'outline' : 'primary'}
                    disabled={isCurrent || upgradeMutation.isPending}
                    onPress={() => upgradeMutation.mutate(plan.code)}
                    style={{ marginTop: spacing.lg }}
                  />
                </Card>
              </TouchableOpacity>
            );
          })
        )}

        <View style={styles.securePaymentFooter}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.secureText}>
            Secured by Razorpay Payments • Cancel or change plans anytime
          </Text>
        </View>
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
    padding: spacing.xxl,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  planCard: {
    marginBottom: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  selectedPlanCard: {
    borderColor: colors.primaryLight,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  planDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    maxWidth: 240,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: spacing.md,
  },
  priceAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pricePeriod: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  featuresList: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  featureText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  bold: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  securePaymentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  secureText: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: spacing.xs,
  },
});
