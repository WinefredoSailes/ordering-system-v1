// src/screens/driver/DriverHomeScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../../utils/logout';
import { fetchUserInfo, fetchDriverOrders } from '../../utils/api'; // 👈 new util for fetching driver orders
import { Colors } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

interface Order {
  id: number;
  tanker_name: string;
  fuel_type: string;
  capacity: number;
  pickup_depot: string;
  pickup_time: string;
  destination: string;
  est_start: string;
  est_end: string;
}

export default function DriverHomeScreen() {
  const navigation = useNavigation();

  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('Hello');
  const [orders, setOrders] = useState<Order[]>([]);

  const loadData = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (!token) throw new Error('No token found');

      // 1. Load driver info
      const user = await fetchUserInfo(token);
      setUserName(user.username);
      setGreeting(getGreetingByTime());

      // 2. Load driver orders
      const driverOrders = await fetchDriverOrders();
      setOrders(driverOrders);
    } catch (err) {
      console.error('Driver load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreetingByTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) return <ActivityIndicator size="large" style={styles.loader} />;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {userName && (
        <View style={styles.greetingBox}>
          <Text style={styles.greeting}>{greeting}!</Text>
          <Text style={styles.userName}>{userName.toUpperCase()}</Text>
        </View>
      )}

      {/* Assigned Orders List */}
      {orders.length > 0 ? (
        orders.map((order) => (
          <View key={order.id} style={styles.card}>
            <Text style={styles.heading}>Order #{order.id}</Text>
            <Text style={styles.label}>
              Tanker: <Text style={styles.value}>{order.tanker_name}</Text>
            </Text>
            <Text style={styles.label}>
              Fuel Type: <Text style={styles.value}>{order.fuel_type}</Text>
            </Text>
            <Text style={styles.label}>
              Capacity: <Text style={styles.value}>{order.capacity} L</Text>
            </Text>

            <Text style={[styles.label, { marginTop: 10 }]}>🛢️ Pickup Depot:</Text>
            <Text style={styles.value}>{order.pickup_depot}</Text>
            <Text style={styles.label}>Pickup Time:</Text>
            <Text style={styles.value}>{order.pickup_time}</Text>

            <Text style={[styles.label, { marginTop: 10 }]}>📍 Destination:</Text>
            <Text style={styles.value}>{order.destination}</Text>
            <Text style={styles.label}>Est. Delivery Start:</Text>
            <Text style={styles.value}>{order.est_start}</Text>
            <Text style={styles.label}>Est. End of Delivery:</Text>
            <Text style={styles.value}>{order.est_end}</Text>
          </View>
        ))
      ) : (
        <Text style={{ color: Colors.textDark, textAlign: 'center', marginTop: 30 }}>
          No assigned orders today 🚛
          
        </Text>
      )}

      {/* Notes / Reminders */}
      <View style={styles.card}>
        <Text style={styles.heading}>Reminders</Text>
        <Text style={styles.note}>
          ✔️ Please verify compartment seals before departure.{'\n'}
          ✔️ Ensure delivery receipt is signed by the receiver.{'\n'}
          ✔️ Use the app to mark delivery complete and upload proof.
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => logout(navigation)}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    paddingTop: 100,
    backgroundColor: Colors.background,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
  greetingBox: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.textDark,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#e9fbff',
    padding: 16,
    marginBottom: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#b2ebf2',
    shadowColor: Colors.textDark,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 10,
  },
  label: {
    fontSize: 15,
    color: Colors.textDark,
    marginTop: 6,
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a2d45',
  },
  note: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  logoutBtn: {
    marginTop: 30,
    paddingVertical: 12,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
