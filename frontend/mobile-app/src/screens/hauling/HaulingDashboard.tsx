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
import { fetchUserInfo } from '../../utils/api';
import { Colors } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

export default function AdminHomeScreen() {
  const navigation = useNavigation();

  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('Hello');

  const loadData = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (!token) throw new Error('No token found');
      const user = await fetchUserInfo(token);
      setUserName(user.username);
      setGreeting(getGreetingByTime());
    } catch (err) {
      console.error('Admin load error:', err);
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

      {/* Overview Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Orders</Text>
          <Text style={styles.statValue}>126</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Active Deliveries</Text>
          <Text style={styles.statValue}>9</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Available Tankers</Text>
          <Text style={styles.statValue}>3</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Drivers on Trip</Text>
          <Text style={styles.statValue}>4</Text>
        </View>
      </View>

      {/* Pending Approvals */}
      <View style={styles.card}>
        <Text style={styles.heading}>Pending Approvals</Text>
        <View style={styles.itemRow}>
          <Text style={styles.label}>Payment Proofs</Text>
          <Text style={styles.value}>5 awaiting</Text>
        </View>
        <View style={styles.itemRow}>
          <Text style={styles.label}>Delivery Confirmations</Text>
          <Text style={styles.value}>3 to verify</Text>
        </View>
      </View>

      {/* Recent Activity Log */}
      <View style={styles.card}>
        <Text style={styles.heading}>Recent Activity</Text>
        <Text style={styles.activityItem}>
          🛒 Order #1345 placed by Customer A
        </Text>
        <Text style={styles.activityItem}>
          🚚 Delivery #1233 confirmed by Driver B
        </Text>
        <Text style={styles.activityItem}>
          📥 Payment proof received for Order #1341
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
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '47%',
    backgroundColor: '#f0f4ff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderColor: '#cfd8dc',
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textDark,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a2d45',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    shadowColor: Colors.textDark,
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 1,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  label: {
    fontSize: 16,
    color: Colors.textDark,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2e7d32',
  },
  activityItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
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
// This code defines the AdminHomeScreen component for an admin dashboard in a React Native application.
// It includes user greeting, statistics cards, pending approvals, recent activity log, and a logout  