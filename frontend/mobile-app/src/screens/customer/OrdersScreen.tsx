import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Button,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { fetchCustomerOrders } from '../../utils/api';
import { Colors } from '../../constants/theme';
import type { Order } from '../../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CustomerStackParamList } from '../../navigation/types';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus';

export default function OrdersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'delivered' | 'pending'>('all');
  const [sortNewestFirst, setSortNewestFirst] = useState(true);

  const loadOrders = async () => {
    try {
      const data = await fetchCustomerOrders();

      // Filter orders first
      let filtered = data;
      if (filter === 'delivered') {
        filtered = data.filter((order: Order) => order.delivery_status === 'delivered');
      } else if (filter === 'pending') {
        filtered = data.filter((order: Order) => order.delivery_status !== 'delivered');
      }

      // Sort orders by date
      const sorted = filtered.sort((a: Order, b: Order) => {
        const aTime = new Date(a.order_date).getTime();
        const bTime = new Date(b.order_date).getTime();
        return sortNewestFirst ? bTime - aTime : aTime - bTime;
      });

      setOrders(sorted);
    } catch (error) {
      console.error('Error fetching orders:', error);
      Alert.alert('Error', 'Failed to load orders.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [filter, sortNewestFirst]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadOrders();
  }, [filter, sortNewestFirst]);

  const toggleSortOrder = () => {
    setSortNewestFirst((prev) => !prev);
  };

  const getFuelStyle = (fuelType: string) => {
    switch (fuelType.toLowerCase()) {
      case 'diesel':
        return { color: Colors.fuelDiesel, fontWeight: '700' as const };
      case 'regular':
        return { color: Colors.fuelRegular, fontWeight: '700' as const };
      case 'premium':
        return { color: Colors.fuelPremium, fontWeight: '700' as const };
      default:
        return { color: Colors.textDark };
    }
  };

  useRefreshOnFocus(loadOrders);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <Button
          title={`Filter: ${filter}`}
          onPress={() => {
            // cycle filter: all → delivered → pending → all
            setFilter((prev) =>
              prev === 'all' ? 'delivered' : prev === 'delivered' ? 'pending' : 'all'
            );
          }}
          color={Colors.primary}
        />
        <Button
          title={`Sort: ${sortNewestFirst ? 'Newest→Oldest' : 'Oldest→Newest'}`}
          onPress={toggleSortOrder}
          color={Colors.primary}
        />
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item }) => {
          const deliveryColor =
            item.delivery_status === 'delivered'
              ? Colors.success
              : item.delivery_status === 'cancelled'
                ? Colors.danger
                : Colors.warning;

          return (
            <TouchableOpacity
              style={styles.orderCard}
              onPress={() => navigation.navigate('OrderDetailsScreen', { orderId: item.id })}
            >
              <Text style={styles.title}>Order #{item.id}</Text>

              <View style={styles.row}>
                <Text style={styles.label}>Fuel Type:</Text>
                <Text style={[styles.value, getFuelStyle(item.fuel_type)]}>
                  {item.fuel_type.toUpperCase()}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Quantity:</Text>
                <Text style={styles.value}>{item.quantity} L</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Order Date:</Text>
                <Text style={styles.value}>
                  {new Date(item.order_date).toLocaleString()}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Delivery Status:</Text>
                <Text style={[styles.value, { color: deliveryColor }]}>
                  {item.delivery_status}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Payment Status:</Text>
                <Text style={styles.value}>{item.status}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: Colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: Colors.textDark },
  filters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  orderCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.textDark, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textDark, flex: 1 },
  value: { fontSize: 14, color: Colors.textDark, textAlign: 'right', flex: 1 },
});
