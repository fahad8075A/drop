import React from 'react';
import { View, Platform, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from '../types/navigation';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { StoresListScreen } from '../screens/stores/StoresListScreen';
import { CopilotHomeScreen } from '../screens/copilot/CopilotHomeScreen';
import { ProductsListScreen } from '../screens/products/ProductsListScreen';
import { OrdersListScreen } from '../screens/orders/OrdersListScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { colors } from '../theme/colors';
import { borderRadius, shadows, spacing } from '../theme/spacing';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primaryIndigo,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
      initialRouteName="HomeTab"
    >
      <Tab.Screen
        name="HomeTab"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'grid' : 'grid-outline'}
              size={size - 1}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="StoresTab"
        component={StoresListScreen}
        options={{
          tabBarLabel: 'Stores',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'storefront' : 'storefront-outline'}
              size={size - 1}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="CopilotTab"
        component={CopilotHomeScreen}
        options={{
          tabBarLabel: 'Copilot AI',
          tabBarLabelStyle: [styles.tabLabel, styles.copilotLabel],
          tabBarIcon: ({ focused }) => (
            <View style={[styles.copilotIconWrapper, focused && styles.copilotIconWrapperFocused]}>
              <Ionicons
                name="sparkles"
                size={20}
                color={colors.white}
              />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="ProductsTab"
        component={ProductsListScreen}
        options={{
          tabBarLabel: 'Products',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'cube' : 'cube-outline'}
              size={size - 1}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="OrdersTab"
        component={OrdersListScreen}
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'receipt' : 'receipt-outline'}
              size={size - 1}
              color={color}
            />
          ),
        }}
      />

      {/* Hidden tab for backwards compatibility navigation */}
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarItemStyle: { display: 'none' },
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 88 : 66,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    paddingTop: 8,
    ...shadows.md,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  copilotLabel: {
    color: colors.primaryIndigo,
    fontWeight: '800',
  },
  copilotIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryIndigo,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    ...shadows.sm,
  },
  copilotIconWrapperFocused: {
    backgroundColor: colors.accent,
    transform: [{ scale: 1.05 }],
  },
});
