import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Feather';
import type { LoginScreenProps } from '../navigation/types';
import { loginUser, fetchUserInfo } from '../utils/api';
import { Colors } from '../constants/theme';
import PrimaryButton from '../components/PrimaryButton';
import { useUser } from '../contexts/UserContext'; // 

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // 👁️ Toggle state
  const { setUser } = useUser(); // 👈 add this after your useState declarations

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const { access, refresh } = await loginUser(username, password);
      await AsyncStorage.setItem('access_token', access);
      await AsyncStorage.setItem('refresh_token', refresh);

      let user;
      try {
        user = await fetchUserInfo(access);
        setUser(user); // 👈 Set user in context
        await AsyncStorage.setItem('userInfo', JSON.stringify(user)); 
        console.log(`✅ Logged in as: ${user.username} (role: ${user.role})`); 
      } catch (err: any) {
        if (err.message === 'SessionExpired') {
          Alert.alert('Session expired', 'Please log in again.');
          await AsyncStorage.removeItem('access_token');
          await AsyncStorage.removeItem('refresh_token');
          navigation.replace('Login');
          return;
        } else {
          Alert.alert('Login Failed', err.message || 'Unable to fetch user info');
          return;
        }
      }

      Toast.show({
        type: 'success',
        text1: 'Login successful',
        position: 'top',
        visibilityTime: 2000,
      });

      const role = user.role?.toLowerCase().trim();
      setTimeout(() => {
        if (role === 'customer') {
          navigation.replace('CustomerNavigator', { screen: 'MakeOrderScreen' });
        } 
        else if (role === 'driver') navigation.replace('DriverDashboard');
        else if (role === 'hauling') navigation.replace('HaulingDashboard');
        else if (role === 'cashier') {
          navigation.replace('CashierNavigator', { screen: 'PendingPaymentsScreen' });

        }
        else Alert.alert('Unknown role', role);
      }, 100);
    } catch (err: any) {
      console.log('Login error:', err.message);
      Alert.alert('Login Failed', err.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/stpc-logo-transparent.png')}
        style={styles.logo}
      />

      <TextInput
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        placeholderTextColor={Colors.textDark}
        editable={!isLoading}
      />

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={styles.passwordInput}
          placeholderTextColor={Colors.textDark}
          editable={!isLoading}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
          <Icon
            name={showPassword ? 'eye-off' : 'eye'}
            size={20}
            color={Colors.textDark}
          />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ marginTop: 20 }}
        />
      ) : (
        <PrimaryButton title="Login" onPress={handleLogin} disabled={isLoading} />
      )}
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    padding: 20,
    backgroundColor: Colors.background,
    paddingTop: 60,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: '#fff',
    color: Colors.textDark,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 15,
    paddingRight: 10,
  },
  passwordInput: {
    flex: 1,
    padding: 12,
    color: Colors.textDark,
  },
  eyeIcon: {
    paddingHorizontal: 5,
  },
  logo: {
    width: 300,
    height: 280,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
});
