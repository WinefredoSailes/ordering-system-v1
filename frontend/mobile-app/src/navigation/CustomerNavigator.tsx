// navigation/CustomerNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/customer/HomeScreen';
import ProfileStackNavigator from './ProfileStackNavigator';

import MakeOrderStackNavigator from './MakeOrderStackNavigator';
import OrdersStackNavigator from './OrdersStackNavigator';
// import UpdateProfileScreen from '../screens/customer/UpdateProfileScreen';

import { Colors } from '../constants/theme';

const Tab = createBottomTabNavigator();

export default function CustomerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#fff',
        headerTitleAlign: 'left',
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#fdd',
        tabBarStyle: { backgroundColor: Colors.primary },
        tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' },
        tabBarIcon: ({ color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Make Order':
              iconName = 'add-circle';
              break;
            case 'Orders':
              iconName = 'list';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'ellipse';
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Make Order" component={MakeOrderStackNavigator} />
      <Tab.Screen name="Orders" component={OrdersStackNavigator} />
      <Tab.Screen name="Profile" component={ProfileStackNavigator} />
    </Tab.Navigator>
  );
}
