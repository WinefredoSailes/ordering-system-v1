// /navigation/types.ts
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  CustomerDashboard: undefined;
  DriverDashboard: undefined;
  HaulingDashboard: undefined;
  CashierDashboard: undefined;
};

export type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;
export type CustomerDashboardProps = NativeStackScreenProps<RootStackParamList, 'CustomerDashboard'>;
export type DriverDashboardProps = NativeStackScreenProps<RootStackParamList, 'DriverDashboard'>;
export type HaulingDashboardProps = NativeStackScreenProps<RootStackParamList, 'HaulingDashboard'>;
export type CashierDashboardProps = NativeStackScreenProps<RootStackParamList, 'CashierDashboard'>;