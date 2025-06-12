// src/navigation/AppNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

import LoginScreen from '../screens/LoginScreen';
import CustomerDashboard from '../screens/CustomerDashboard';
import DriverDashboard from '../screens/DriverDashboard';
import HaulingDashboard from '../screens/HaulingDashboard';
import CashierDashboard from '../screens/CashierDashboard';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="CustomerDashboard" component={CustomerDashboard} />
        <Stack.Screen name="DriverDashboard" component={DriverDashboard} />
        <Stack.Screen name="HaulingDashboard" component={HaulingDashboard} />
        <Stack.Screen name="CashierDashboard" component={CashierDashboard} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
