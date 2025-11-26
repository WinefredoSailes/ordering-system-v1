import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  RefreshControl, ActivityIndicator, TouchableOpacity, SafeAreaView
} from 'react-native';
// import { logout } from '../../utils/logout';
import { fetchUserInfo, fetchCashierOrders } from '../../utils/api';
import { Colors } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

export default function CashierHomeScreen() {
  const navigation = useNavigation();
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [greeting, setGreeting] = useState('Hello');

  const loadData = useCallback(async () => {
    try {
      const user = await fetchUserInfo();
      setUserName(user.username);
      setGreeting(getGreetingByTime());

      const fetchedOrders = await fetchCashierOrders();
      console.log('Fetched orders from backend:', fetchedOrders); // debug log
      setOrders(fetchedOrders);
    } catch (err) {
      console.error('Cashier load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreetingByTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning, Cashier';
    if (hour < 18) return 'Good afternoon, Cashier';
    return 'Good evening, Cashier';
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return '✅ marked as Paid';
      case 'rejected':
        return '❌ proof rejected';
      case 'expired':
        return '⚠️ payment expired';
      case 'pending':
      case 'awaiting_verification':
        return '🧾 Payment proof pending';
      default:
        return 'ℹ️ unknown status';
    }
  };

  const totalOrders = orders.length;
  const pendingPayments = orders.filter(
    o => o.status === 'pending' || o.status === 'awaiting_verification'
  ).length;
  const approvedProofs = orders.filter(o => o.status === 'paid').length;
  const rejectedProofs = orders.filter(o => o.status === 'rejected').length;
  const expiredPayments = orders.filter(o => o.status === 'expired').length;

  if (loading) return <ActivityIndicator size="large" style={styles.loader} />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {userName && (
          <View style={styles.greetingBox}>
            <Text style={styles.greeting}>{greeting}!</Text>
            <Text style={styles.userName}>{userName.toUpperCase()}</Text>
          </View>
        )}

        {/* Summary Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Orders</Text>
            <Text style={styles.statValue}>{totalOrders}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Pending Payments</Text>
            <Text style={styles.statValue}>{pendingPayments}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Approved Proofs</Text>
            <Text style={styles.statValue}>{approvedProofs}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Rejected Proofs</Text>
            <Text style={styles.statValue}>{rejectedProofs}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Expired Payments</Text>
            <Text style={styles.statValue}>{expiredPayments}</Text>
          </View>
        </View>

        {/* Payment Activity */}
        <View style={styles.card}>
          <Text style={styles.heading}>Recent Payment Activity</Text>
          {orders.slice(0, 5).map((order) => (
            <Text key={order.id} style={styles.activityItem}>
              Order #{order.id} {getStatusLabel(order.status)}
            </Text>
          ))}
        </View>

        {/* Notices */}
        <View style={styles.card}>
          <Text style={styles.heading}>Reminders</Text>
          <Text style={styles.noticeItem}>📸 Always double-check image clarity.</Text>
          <Text style={styles.noticeItem}>⚖ Match amount in proof vs order summary.</Text>
          <Text style={styles.noticeItem}>🕒 Approve payments only during office hours.</Text>
        </View>

        {/* <TouchableOpacity style={styles.logoutBtn} onPress={() => logout(navigation)}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity> */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: {
    padding: 20,
    paddingBottom: 80, // <-- add extra bottom padding to avoid tab overlap
  },
  loader: { flex: 1, justifyContent: 'center' },
  greetingBox: { marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: '600', color: Colors.textDark },
  userName: { fontSize: 22, fontWeight: 'bold', color: Colors.textDark, marginTop: 4 },
  statsContainer: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20,
  },
  statCard: {
    width: '47%', backgroundColor: '#f9fbe7', borderRadius: 10, padding: 16, marginBottom: 12,
    borderColor: '#c5e1a5', borderWidth: 1,
  },
  statLabel: { fontSize: 14, color: Colors.textDark, marginBottom: 8 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#2e7d32' },
  card: {
    backgroundColor: '#fff', padding: 16, marginBottom: 20, borderRadius: 10,
    borderWidth: 1, borderColor: '#ccc',
    shadowColor: Colors.textDark, shadowOpacity: 0.08, shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4, elevation: 1,
  },
  heading: { fontSize: 18, fontWeight: 'bold', color: Colors.textDark, marginBottom: 10 },
  activityItem: { fontSize: 14, color: '#444', marginBottom: 6 },
  noticeItem: { fontSize: 14, color: '#333', marginBottom: 4 },
  logoutBtn: {
    marginTop: 30, paddingVertical: 12, backgroundColor: Colors.primary,
    borderRadius: 8, alignItems: 'center',
  },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
