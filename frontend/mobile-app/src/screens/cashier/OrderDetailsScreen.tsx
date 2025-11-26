import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, ActivityIndicator,
  StyleSheet, SafeAreaView, TouchableOpacity
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import type { CashierStackParamList } from '../../navigation/types';
import { fetchOrderById } from '../../utils/api';
import { Colors } from '../../constants/theme';

type OrderDetailsRouteProp = RouteProp<CashierStackParamList, 'OrderDetails'>;

export default function OrderDetailsScreen() {
  const route = useRoute<OrderDetailsRouteProp>();
  const { orderId } = route.params;

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const fetched = await fetchOrderById(orderId);
        console.log('[OrderDetailsScreen] fetched order:', fetched);
        setOrder(fetched);
      } catch (err) {
        console.error('Error fetching order details:', err);
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [orderId]);

  if (loading) return <ActivityIndicator size="large" style={styles.loader} />;
  if (!order) return <Text style={styles.notice}>⚠ Could not load order details.</Text>;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Order Details</Text>
        <Text style={styles.detail}>Order ID: #{order.id}</Text>
        <Text style={styles.detail}>Customer: {order.customer?.username ?? 'Unknown'}</Text>
        <Text style={styles.detail}>Amount: ₱{order.amount ?? 'N/A'}</Text>
        <Text style={styles.detail}>Status: {order.status}</Text>
        <Text style={styles.detail}>Delivery Status: {order.delivery_status}</Text>
        <Text style={styles.detail}>Fuel Type: {order.fuel_type}</Text>
        <Text style={styles.detail}>Quantity: {order.quantity}</Text>
        <Text style={styles.detail}>Order Date: {order.order_date}</Text>
        <Text style={styles.detail}>Delivery Date: {order.delivery_date ?? 'Not delivered yet'}</Text>

        {/* Static Approve / Reject buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.approveBtn}>
            <Text style={styles.buttonText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.rejectBtn}>
            <Text style={styles.buttonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 20, paddingBottom: 80, paddingTop: 80 },
  loader: { flex: 1, justifyContent: 'center' },
  heading: { fontSize: 20, fontWeight: 'bold', color: Colors.textDark, marginBottom: 16 },
  detail: { fontSize: 16, color: '#333', marginBottom: 8 },
  notice: { fontSize: 16, color: '#555', textAlign: 'center', marginTop: 40 },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  approveBtn: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#E53935',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});
