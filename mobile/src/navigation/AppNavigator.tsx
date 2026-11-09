import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { MainTabNavigator } from './MainTabNavigator';
import { StoreDetailScreen } from '../screens/stores/StoreDetailScreen';
import { CreateStoreScreen } from '../screens/stores/CreateStoreScreen';
import { ProductDetailScreen } from '../screens/products/ProductDetailScreen';
import { AddProductScreen } from '../screens/products/AddProductScreen';
import { OrderDetailScreen } from '../screens/orders/OrderDetailScreen';
import { SubscriptionScreen } from '../screens/subscription/SubscriptionScreen';
import { AnalyticsScreen } from '../screens/analytics/AnalyticsScreen';
import { CopilotHomeScreen } from '../screens/copilot/CopilotHomeScreen';
import { StoreStudioScreen } from '../screens/copilot/StoreStudioScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
      initialRouteName="Main"
    >
      <Stack.Screen name="Main" component={MainTabNavigator} />
      <Stack.Screen name="StoreDetail" component={StoreDetailScreen} />
      <Stack.Screen
        name="CreateStore"
        component={CreateStoreScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen
        name="AddProduct"
        component={AddProductScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} />
      <Stack.Screen name="CopilotHome" component={CopilotHomeScreen} />
      <Stack.Screen
        name="StoreStudio"
        component={StoreStudioScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
};
