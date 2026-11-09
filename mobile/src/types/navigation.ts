import { NavigatorScreenParams } from '@react-navigation/native';
import { GeneratedStoreConfig } from '../services/ai.service';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  StoresTab: undefined;
  CopilotTab: undefined;
  ProductsTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  StoreDetail: { storeId: string };
  CreateStore: undefined;
  ProductDetail: { productId: string };
  AddProduct: undefined;
  OrderDetail: { orderId: string };
  Subscription: undefined;
  Analytics: undefined;
  CopilotHome: undefined;
  StoreStudio: { config: GeneratedStoreConfig; storeId?: string };
  Profile: undefined;
};
