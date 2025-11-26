import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  RefreshControl, ActivityIndicator, SafeAreaView, TouchableOpacity
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CashierStackParamList } from '../../navigation/types';
import { fetchCashierOrders } from '../../utils/api';
import { Colors } from '../../constants/theme';

// ✅ Define type to describe your order object
type Order = {
  id: number;
  status: string;
  customer_name?: string;
  amount?: number;
};

export default function PendingPaymentsScreen() {
  // ✅ Use navigation with correct type
  const navigation = useNavigation<NativeStackNavigationProp<CashierStackParamList>>();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);

  const loadData = useCallback(async () => {
    try {
      const fetchedOrders: Order[] = await fetchCashierOrders();
      console.log('[PendingPaymentsScreen] fetched orders:', fetchedOrders);

      // Filter only pending & awaiting_verification
      const filtered = fetchedOrders.filter(
        (o) => o.status === 'pending' || o.status === 'awaiting_verification'
      );
      setPendingOrders(filtered);
    } catch (err) {
      console.error('PendingPayments load error:', err);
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

  if (loading) return <ActivityIndicator size="large" style={styles.loader} />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.heading}>Pending Payment Verifications</Text>

        {pendingOrders.length === 0 ? (
          <Text style={styles.notice}>🎉 No pending payments right now.</Text>
        ) : (
          pendingOrders.map(order => (
            <TouchableOpacity
              key={order.id}
              style={styles.orderCard}
              onPress={() => navigation.navigate('OrderDetails', { orderId: order.id })}
            >
              <Text style={styles.orderId}>Order #{order.id}</Text>
              <Text style={styles.orderDetail}>Customer: {order.customer_name ?? 'Unknown'}</Text>
              <Text style={styles.orderDetail}>Amount: ₱{order.amount ?? 'N/A'}</Text>
              <Text style={styles.orderDetail}>Status: {order.status}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: {
    padding: 20,
    paddingBottom: 80,
  },
  loader: { flex: 1, justifyContent: 'center' },
  heading: { fontSize: 20, fontWeight: 'bold', color: Colors.textDark, marginBottom: 16 },
  notice: { fontSize: 16, color: '#555', textAlign: 'center', marginTop: 40 },
  orderCard: {
    backgroundColor: '#fff', padding: 14, marginBottom: 12, borderRadius: 8,
    borderWidth: 1, borderColor: '#ccc',
    shadowColor: Colors.textDark, shadowOpacity: 0.08, shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4, elevation: 1,
  },
  orderId: { fontSize: 16, fontWeight: 'bold', color: Colors.primary, marginBottom: 4 },
  orderDetail: { fontSize: 14, color: '#333' },
});
