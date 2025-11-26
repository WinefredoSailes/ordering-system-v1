import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchTankers, fetchCompartments } from '../../utils/api';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CustomerStackParamList } from '../../navigation/types';
import BackHeader from '../../components/BackHeader';
import { Colors } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus';

interface Tanker {
  id: number;
  name: string;
}

interface Compartment {
  id: number;
  compartment_number: number;
  fuel_type: string | null;
  capacity: number;
  current_filled: number;
  is_full: boolean;
  is_reserved: boolean;
  is_paid: boolean;
  is_approved: boolean;
  is_delivered: boolean;
  is_cancelled: boolean;
}


export default function MakeOrderScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
  const [tankers, setTankers] = useState<Tanker[]>([]);
  const [selectedTanker, setSelectedTanker] = useState<number | null>(null);
  const [compartments, setCompartments] = useState<Compartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useUser();

  if (!user) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  if (!['customer', 'admin'].includes(user.role)) {
    return (
      <View style={styles.container}>
        <Text style={{ color: Colors.danger || 'red', fontSize: 16, textAlign: 'center', marginTop: 20 }}>
          Access Denied: You are not authorized to view this page.
        </Text>

      </View>
    );
  }

  const loadTankers = async () => {
    try {
      const data = await fetchTankers();
      setTankers(data);
    } catch (error) {
      console.error('Error fetching tankers:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCompartments = async (tankerId: number) => {
    try {
      const data = await fetchCompartments(tankerId);
      setCompartments(data);
    } catch (error) {
      console.error('Error fetching compartments:', error);
    }
  };

  const handleTankerChange = async (tankerId: number | null) => {
    setSelectedTanker(tankerId);
    if (tankerId === null) {
      setCompartments([]);
      return;
    }

    setLoading(true);
    await loadCompartments(tankerId);
    setLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTankers();
    if (selectedTanker) {
      await loadCompartments(selectedTanker);
    }
    setRefreshing(false);
  }, [selectedTanker]);



  useRefreshOnFocus(loadTankers);

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <BackHeader title="Go Back" />
      <Text style={styles.title}>Make an Order</Text>

      <Text style={styles.label}>Select a Tanker:</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={selectedTanker}
          onValueChange={handleTankerChange}
          style={styles.picker}
        >
          <Picker.Item label="-- Select Tanker --" value={null} />
          {tankers.map((tanker) => (
            <Picker.Item key={tanker.id} label={tanker.name} value={tanker.id} />
          ))}
        </Picker>
      </View>

      {selectedTanker && (
        <FlatList
          data={compartments}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => {
            const isDisabled =
              item.is_full ||
              item.is_reserved ||
              item.is_paid ||
              item.is_approved;

            let statusLabel = 'Available';
            let statusColor = '#4CAF50';

            if (item.is_cancelled) {
              statusLabel = 'Cancelled';
              statusColor = '#9E9E9E';
            } else if (item.is_delivered) {
              statusLabel = 'Delivered';
              statusColor = '#3F51B5';
            } else if (item.is_approved) {
              statusLabel = 'Approved';
              statusColor = '#2196F3';
            } else if (item.is_paid) {
              statusLabel = 'Paid';
              statusColor = '#FF9800';
            } else if (item.is_reserved) {
              statusLabel = 'Reserved';
              statusColor = '#FF5722';
            } else if (item.is_full) {
              statusLabel = 'Full';
              statusColor = '#F44336';
            }


            return (
              <TouchableOpacity
                disabled={isDisabled}
                style={[
                  styles.compartmentCard,
                  isDisabled && styles.disabledCard,
                ]}
                onPress={() => {
                  navigation.navigate('OrderFormScreen', {
                    compartment: item,
                    tankerId: selectedTanker,
                    tankerName:
                      tankers.find((t) => t.id === selectedTanker)?.name || 'Unknown',
                  });
                }}
              >
                <Text style={styles.compartmentTitle}>
                  Compartment {item.compartment_number}
                </Text>
                <Text style={styles.detail}>Fuel Type: <Text style={styles.value}>{item.fuel_type || 'N/A'}</Text></Text>
                <Text style={styles.detail}>Capacity: <Text style={styles.value}>{item.capacity} L</Text></Text>
                <Text style={styles.detail}>Filled: <Text style={styles.value}>{item.current_filled} L</Text></Text>
                <Text style={styles.detail}>Remaining: <Text style={styles.value}>{item.capacity - item.current_filled} L</Text></Text>
                <Text style={[styles.status, { color: statusColor }]}>Status: {statusLabel}</Text>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: Colors.textDark,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: Colors.textDark,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#cedee1',
    borderRadius: 5,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
    width: '100%',
    color: Colors.textDark,
  },
  compartmentCard: {
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#cedee1',
    borderRadius: 8,
    backgroundColor: '#ffe0b2',
  },
  disabledCard: {
    backgroundColor: '#fff7f0',
    opacity: 0.6,
  },
  compartmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 4,
  },
  detail: {
    fontSize: 14,
    color: Colors.textDark,
  },
  value: {
    fontWeight: '600',
    color: '#333',
  },
  status: {
    marginTop: 6,
    fontWeight: 'bold',
  },
});
