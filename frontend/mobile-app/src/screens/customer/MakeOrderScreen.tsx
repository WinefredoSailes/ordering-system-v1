import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { fetchTankers, fetchCompartments } from '../../utils/api';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CustomerStackParamList } from '../../navigation/types';
import BackHeader from '../../components/BackHeader';
import { Colors } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus';

interface Tanker { id: number; name: string; }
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

  if (!user) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  if (!['customer', 'admin'].includes(user.role))
    return (
      <View style={styles.container}>
        <Text style={{ color: Colors.danger || 'red', fontSize: 16, textAlign: 'center', marginTop: 20 }}>
          Access Denied
        </Text>
      </View>
    );

  /** SAFE ASYNC FETCH FUNCTIONS */
  const loadTankers = useCallback(async () => {
    let isMounted = true;
    setLoading(true);
    try {
      const data = await fetchTankers();
      if (isMounted) setTankers(data);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load tankers.');
    } finally {
      if (isMounted) setLoading(false);
    }
  }, []);

  const loadCompartments = useCallback(async (tankerId: number) => {
    let isMounted = true;
    setLoading(true);
    try {
      const data = await fetchCompartments(tankerId);
      if (isMounted) setCompartments(data);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load compartments.');
    } finally {
      if (isMounted) setLoading(false);
    }
  }, []);
  const handleTankerChange = useCallback(async (tankerId: number | null) => {
    setSelectedTanker(tankerId);
    if (!tankerId) return setCompartments([]);
    await loadCompartments(tankerId);
  }, [loadCompartments]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTankers();
    if (selectedTanker) await loadCompartments(selectedTanker);
    setRefreshing(false);
  }, [loadTankers, loadCompartments, selectedTanker]);

  useRefreshOnFocus(loadTankers);

  useEffect(() => {
    loadTankers();
  }, [loadTankers]);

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
          {tankers.map(t => <Picker.Item key={t.id} label={t.name} value={t.id} />)}
        </Picker>
      </View>

      {selectedTanker && (
        <FlatList
          data={compartments}
          keyExtractor={item => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => {
            const isDisabled = item.is_full || item.is_reserved || item.is_paid || item.is_approved;
            let statusLabel = 'Available';
            let statusColor = '#4CAF50';
            if (item.is_cancelled) { statusLabel = 'Cancelled'; statusColor = '#9E9E9E'; }
            else if (item.is_delivered) { statusLabel = 'Delivered'; statusColor = '#3F51B5'; }
            else if (item.is_approved) { statusLabel = 'Approved'; statusColor = '#2196F3'; }
            else if (item.is_paid) { statusLabel = 'Paid'; statusColor = '#FF9800'; }
            else if (item.is_reserved) { statusLabel = 'Reserved'; statusColor = '#FF5722'; }
            else if (item.is_full) { statusLabel = 'Full'; statusColor = '#F44336'; }

            return (
              <TouchableOpacity
                disabled={isDisabled}
                style={[styles.compartmentCard, isDisabled && styles.disabledCard]}
                onPress={() => navigation.navigate('OrderFormScreen', {
                  compartment: item,
                  tankerId: selectedTanker,
                  tankerName: tankers.find(t => t.id === selectedTanker)?.name || 'Unknown',
                })}
              >
                <Text style={styles.compartmentTitle}>Compartment {item.compartment_number}</Text>
                <Text style={styles.detail}>Fuel Type: {item.fuel_type || 'N/A'}</Text>
                <Text style={styles.detail}>Capacity: {item.capacity} L</Text>
                <Text style={styles.detail}>Filled: {item.current_filled} L</Text>
                <Text style={styles.detail}>Remaining: {item.capacity - item.current_filled} L</Text>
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
  container: { flex: 1, padding: 20, backgroundColor: Colors.background },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, color: Colors.textDark },
  label: { fontSize: 16, marginBottom: 5, color: Colors.textDark },
  pickerWrapper: { borderWidth: 1, borderColor: '#cedee1', borderRadius: 5, marginBottom: 15, backgroundColor: '#fff' },
  picker: { height: 50, width: '100%', color: Colors.textDark },
  compartmentCard: { padding: 12, marginVertical: 6, borderWidth: 1, borderColor: '#cedee1', borderRadius: 8, backgroundColor: '#ffe0b2' },
  disabledCard: { backgroundColor: '#fff7f0', opacity: 0.6 },
  compartmentTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4, color: Colors.textDark },
  detail: { fontSize: 14, color: Colors.textDark },
  status: { marginTop: 6, fontWeight: 'bold' },
});
