// src/screens/LoginScreen.tsx
import React from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LoginScreenProps } from '../navigation/types';

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');

 const handleLogin = async () => {
  console.log('Sending login data:', { username, password });

  try {
    const response = await axios.post(
      'http://192.168.1.8:8000/api/token/',
      { username, password },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const { access, refresh } = response.data;
    await AsyncStorage.setItem('access_token', access);
    await AsyncStorage.setItem('refresh_token', refresh);

    const userResponse = await axios.get('http://192.168.1.8:8000/api/user/', {
      headers: { Authorization: `Bearer ${access}` },
    });

    console.log('User data:', userResponse.data); // 👈 useful for debugging

    const role = userResponse.data.role?.toLowerCase().trim();
    if (role === 'customer') navigation.replace('CustomerDashboard');
    else if (role === 'driver') navigation.replace('DriverDashboard');
    else if (role === 'hauling') navigation.replace('HaulingDashboard');
    else if (role === 'cashier') navigation.replace('CashierDashboard');
    else Alert.alert('Unknown role', role);

  } catch (err: any) {
    console.log('Login error:', err?.response?.data || err.message);
    Alert.alert('Login Failed', 'Invalid credentials');
  }
};

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput placeholder="Username" value={username} onChangeText={setUsername} style={styles.input} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, borderRadius: 5 },
});
