import React from 'react';
import { View } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { UserProvider } from './src/contexts/UserContext';

export default function App() {
  return (
    <UserProvider>
      <View style={{ flex: 1 }}>
        <AppNavigator />
        <Toast />
      </View>
    </UserProvider>
  );
}
