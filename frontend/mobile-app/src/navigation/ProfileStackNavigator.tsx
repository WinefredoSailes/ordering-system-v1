import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from '../screens/customer/ProfileScreen';
import UpdateProfileScreen from '../screens/customer/UpdateProfileScreen';

export type ProfileStackParamList = {
  ProfileScreen: undefined;
  UpdateProfileScreen: { userInfo: any };  // ✅ add this
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="UpdateProfileScreen"
        component={UpdateProfileScreen}
        options={{ title: 'Update Profile' }}
      />
    </Stack.Navigator>
  );
}
