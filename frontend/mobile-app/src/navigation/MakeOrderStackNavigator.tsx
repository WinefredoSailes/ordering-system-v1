import React from 'react';
// navigation/MakeOrderStackNavigator.tsx

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MakeOrderScreen from '../screens/customer/MakeOrderScreen';
import OrderFormScreen from '../screens/customer/OrderFormScreen';
import type { CustomerStackParamList } from './types'; 
import OrderDetailsScreen from '../screens/customer/OrderDetailsScreen';

import OrdersScreen from '../screens/customer/OrdersScreen'; // ✅ add this


const Stack = createNativeStackNavigator<CustomerStackParamList>(); // ✅ fix here

export default function MakeOrderStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MakeOrderScreen"
        component={MakeOrderScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OrderFormScreen"
        component={OrderFormScreen}
        options={{ headerShown: false }}
      />
      {/* <Stack.Screen name="OrderDetailsScreen" component={OrderDetailsScreen} /> */}
    </Stack.Navigator>
  );
}
