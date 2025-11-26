// src/navigation/AppNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

import LoginScreen from '../screens/LoginScreen';
import CustomerNavigator from '../navigation/CustomerNavigator';
import DriverDashboard from '../screens/driver/DriverDashboard';
import HaulingDashboard from '../screens/hauling/HaulingDashboard';
import CashierNavigator from '../navigation/CashierNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="CustomerNavigator" component={CustomerNavigator} />
        <Stack.Screen name="DriverDashboard" component={DriverDashboard} />
        <Stack.Screen name="HaulingDashboard" component={HaulingDashboard} />
        <Stack.Screen name="CashierNavigator" component={CashierNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
