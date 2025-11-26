import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { fetchCustomerOrders } from '../../utils/api';
import { Colors } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus';

type Order = {
  id: number;
  fuel_type: string;
  quantity: number;
  status: string;
  delivery_status: string;
  order_date: string;
  delivery_date?: string;
};

export default function CustomerHomeScreen() {
  const [latestOrder, setLatestOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState<string>('Hello');

  const navigation = useNavigation();
  const { user } = useUser();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const orders = await fetchCustomerOrders();
      if (orders.length > 0) {
        const sorted = orders.sort(
          (a: Order, b: Order) =>
            new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
        );
        setLatestOrder(sorted[0]);
      } else {
        setLatestOrder(null);
      }

      setGreeting(getGreetingByTime());
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreetingByTime = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };


  useRefreshOnFocus(loadData);

  if (loading) return <ActivityIndicator size="large" style={styles.loader} />;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {user && (
        <View style={styles.greetingBox}>
          <Text style={styles.greeting}>{greeting}!</Text>
          <Text style={styles.userName}>
            {(user.full_name || user.username).toUpperCase()}
          </Text>
        </View>
      )}

      {/* 🚀 Price Update Card */}
      <View style={styles.priceCard}>
        <Text style={styles.priceHeader}>Price Update as of June 17, 2025</Text>
        <View style={styles.priceRow}>
          <View style={[styles.priceBox, { backgroundColor: '#ffebee' }]}>
            <Text style={styles.priceLabel}>SPECIAL</Text>
            <Text style={styles.priceValue}>₱49.75</Text>
          </View>
          <View style={[styles.priceBox, { backgroundColor: '#e8f5e9' }]}>
            <Text style={styles.priceLabel}>REGULAR</Text>
            <Text style={styles.priceValue}>₱48.25</Text>
          </View>
          <View style={[styles.priceBox, { backgroundColor: '#e3f2fd' }]}>
            <Text style={styles.priceLabel}>DIESEL</Text>
            <Text style={styles.priceValue}>₱43.10</Text>
          </View>
        </View>
        <Text style={styles.cycleText}>Cycle: June 17 – June 23, 2025</Text>
      </View>

      {/* 📰 News Feed Card */}
      <View style={styles.newsCard}>
        <Text style={styles.newsDate}>Date: June 21, 2025 @ 09:30</Text>
        <Text style={styles.newsTitle}>MOPs/WTI Update</Text>
        <Text style={styles.newsContent}>
          Good day to all! At last, there is a high possibility of price rollback (for gasoline only)
          next Tuesday as per MOPs latest indication. Please plan properly your ordering....{'\n\n'}
          Expected price movement as of 06/21/2025:
        </Text>
        <Text style={styles.newsHighlight}>Gasoline: -1.55 php/liter Rollback</Text>
        <Text style={[styles.newsHighlight, { color: 'blue' }]}>
          Regular: 0.00 php/liter The Same
        </Text>
        <Text style={[styles.newsHighlight, { color: '#d32f2f' }]}>
          Diesel: +3.25 php/liter Hike
        </Text>
      </View>

      {/* 🧾 Latest Order Info */}
      {latestOrder ? (
        <View style={styles.card}>
          <Text style={styles.heading}>Your Latest Order</Text>
          <Text style={styles.label}>
            Fuel: <Text style={styles.value}>{latestOrder.fuel_type}</Text>
          </Text>
          <Text style={styles.label}>
            Quantity: <Text style={styles.value}>{latestOrder.quantity} L</Text>
          </Text>
          <Text style={styles.label}>
            Status: <Text style={styles.value}>{latestOrder.status}</Text>
          </Text>
          <Text style={styles.label}>
            Delivery Status: <Text style={styles.value}>{latestOrder.delivery_status}</Text>
          </Text>
          <Text style={styles.label}>
            Order Date:{' '}
            <Text style={styles.value}>
              {new Date(latestOrder.order_date).toLocaleString()}
            </Text>
          </Text>
          {latestOrder.delivery_date && (
            <Text style={styles.label}>
              Delivery Date:{' '}
              <Text style={styles.value}>
                {new Date(latestOrder.delivery_date).toLocaleString()}
              </Text>
            </Text>
          )}
        </View>
      ) : (
        <Text style={styles.noOrdersText}>No orders found.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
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
  priceCard: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#fff7f0',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ffe0b2',
  },
  priceHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceBox: {
    flex: 1,
    marginHorizontal: 5,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textDark,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginTop: 5,
  },
  cycleText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#666',
    marginTop: 10,
  },
  newsCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 20,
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
  newsDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  newsContent: {
    fontSize: 14,
    color: Colors.textDark,
    marginBottom: 8,
    lineHeight: 20,
  },
  newsHighlight: {
    fontSize: 14,
    fontWeight: '600',
    color: '#388e3c',
  },
  card: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#fff7f0',
    shadowColor: Colors.textDark,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    color: Colors.textDark,
    marginBottom: 4,
  },
  value: {
    fontWeight: '600',
    color: '#333',
  },
  noOrdersText: {
    fontSize: 16,
    color: Colors.textDark,
    textAlign: 'center',
  },
});
