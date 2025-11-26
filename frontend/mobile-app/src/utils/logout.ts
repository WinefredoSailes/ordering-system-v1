import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

export const logout = async (navigation: any) => {
  try {

    console.log('🔒 Logging out...');   // ✅ Add this log so you see it in the console
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('refresh_token');

    // ✅ Show toast before navigating
    Toast.show({
      type: 'success',
      text1: 'Logged out successfully',
      position: 'top',
      visibilityTime: 2000,
    });

    // ⏱ Delay navigation slightly so toast is visible
    setTimeout(() => {
      console.log('✅ Navigation reset to Login screen'); // optional: another log
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }, 100); // 100ms is usually enough
  } catch (err) {
    console.error('Logout error:', err);
  }
};
// This utility function handles user logout by clearing tokens from AsyncStorage
// and showing a success toast message. It also resets the navigation stack to the Login screen.