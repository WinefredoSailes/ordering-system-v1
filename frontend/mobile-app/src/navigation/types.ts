import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

// Root stack (your top-level navigators)
export type RootStackParamList = {
  Login: undefined;
  CustomerNavigator: {
    screen: keyof CustomerStackParamList;
    params?: CustomerStackParamList[keyof CustomerStackParamList];
  };
  DriverDashboard: undefined;
  HaulingDashboard: undefined;
  CashierNavigator: {
    screen: keyof CashierStackParamList;
    params?: CashierStackParamList[keyof CashierStackParamList];
  };
};

// Customer stack screens
export type CustomerStackParamList = {
  MakeOrderScreen: undefined;
  OrderFormScreen: {
    compartment: {
      id: number;
      compartment_number: number;
      fuel_type: string | null;
      capacity: number;
      current_filled: number;
      is_full: boolean;
    };
    tankerId: number;
    tankerName: string;
  };
  OrderDetailsScreen: { orderId: number };
};

// ✅ New: Cashier stack screens
export type CashierStackParamList = {
  PendingPaymentsScreen: undefined;
  OrderDetails: { orderId: number }; // you can replace 'any' with your proper Order type later
};

// Convenience types for use in screens
export type OrderFormRouteProp = RouteProp<CustomerStackParamList, 'OrderFormScreen'>;

export type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;
export type CustomerNavigatorProps = NativeStackScreenProps<RootStackParamList, 'CustomerNavigator'>;
export type DriverDashboardProps = NativeStackScreenProps<RootStackParamList, 'DriverDashboard'>;
export type HaulingDashboardProps = NativeStackScreenProps<RootStackParamList, 'HaulingDashboard'>;
export type CashierNavigatorProps = NativeStackScreenProps<RootStackParamList, 'CashierNavigator'>;

// Optional: if you create Cashier stack navigator separately
export type CashierScreenProps<T extends keyof CashierStackParamList> =
  NativeStackScreenProps<CashierStackParamList, T>;
