//cashier tab navigator
// 
// import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import DashboardScreen from '../screens/cashier/CashierDashboard';
import PendingPaymentsScreen from '../screens/cashier/PendingPaymentsScreen';
import ProfileScreen from '../screens/cashier/ProfileScreen';
import { Colors } from '../constants/theme'; // adjust if path differs

const Tab = createBottomTabNavigator();

export default function CashierTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        title: route.name,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: '#777',
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopWidth: 0.5,
          borderTopColor: '#ccc',
          paddingBottom: 4,
          height: 100,
        },
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Dashboard') {
            return <Ionicons name="home" size={size} color={color} />;
          } else if (route.name === 'Pending') {
            return <Ionicons name="list" size={size} color={color} />;
          } else if (route.name === 'Profile') {
            return <Ionicons name="person" size={size} color={color} />;
          } else {
            return null;
          }
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Pending" component={PendingPaymentsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
