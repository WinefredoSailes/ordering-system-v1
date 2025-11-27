import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Button,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { OrderFormRouteProp } from '../../navigation/types';
import type { OrderPayload } from '../../types';
import { submitOrder } from '../../utils/api';
import { Colors } from '../../constants/theme';

export default function OrderFormScreen() {
  const route = useRoute<OrderFormRouteProp>();
  const navigation = useNavigation();
  const { compartment, tankerId, tankerName } = route.params;

  const [quantity, setQuantity] = useState('');
  const [selectedFuel, setSelectedFuel] = useState<string | null>(compartment.fuel_type);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const remaining = compartment.capacity - compartment.current_filled;

  const fuelTypes = [
    { label: 'Diesel', value: 'diesel' },
    { label: 'Premium', value: 'premium' },
    { label: 'Regular', value: 'regular' },
  ];

  const quantityOptions = [500, 1000, 1500, 2000]
    .filter(qty => qty <= remaining)
    .map(qty => ({ label: `${qty}`, value: `${qty}` }));

  /** SAFE SUBMIT ORDER */
  const handleSubmit = useCallback(async () => {
    const numericQuantity = parseFloat(quantity);
    if (isNaN(numericQuantity) || numericQuantity <= 0) {
      return Alert.alert('Invalid Quantity', 'Please enter a valid number.');
    }
    if (numericQuantity > remaining) {
      return Alert.alert('Quantity Exceeds Capacity', `Only ${remaining}L available.`);
    }
    if (!selectedFuel) {
      return Alert.alert('Missing Fuel Type', 'Please select a fuel type.');
    }

    const orderPayload: OrderPayload = {
      tanker_id: tankerId,
      compartment_id: compartment.id,
      fuel_type: selectedFuel,
      quantity: numericQuantity,
    };

    let isMounted = true;
    try {
      setIsSubmitting(true);
      const result = await submitOrder(orderPayload);
      if (!isMounted) return;
      Alert.alert('Order Submitted', `Order #${result.id} placed successfully.`);
      navigation.goBack();
    } catch (error: any) {
      if (!isMounted) return;
      console.error('submitOrder failed', error);
      Alert.alert('Error', error.message || 'Failed to submit order.');
    } finally {
      if (isMounted) setIsSubmitting(false);
    }
    return () => { isMounted = false; };
  }, [quantity, selectedFuel, tankerId, compartment.id, remaining, navigation]);

  /** AUTO SELECT QUANTITY IF ONLY ONE OPTION */
  useEffect(() => {
    if (quantityOptions.length === 1) setQuantity(quantityOptions[0].value);
    else if (!quantityOptions.some(opt => opt.value === quantity)) setQuantity('');
  }, [quantityOptions, quantity]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fill Up Order Form</Text>

      <Text style={styles.label}>Tanker</Text>
      <Text style={styles.infoText}>{tankerName}</Text>

      <Text style={styles.label}>Compartment</Text>
      <Text style={styles.infoText}>#{compartment.compartment_number}</Text>

      <Text style={styles.label}>Remaining Capacity</Text>
      <Text style={styles.infoText}>{remaining} L</Text>

      <Text style={styles.label}>Fuel Type</Text>
      <RNPickerSelect
        onValueChange={setSelectedFuel}
        value={selectedFuel}
        placeholder={{ label: 'Select fuel type...', value: null }}
        items={fuelTypes}
        style={{ inputIOS: styles.input, inputAndroid: styles.input }}
        disabled={isSubmitting}
      />

      <Text style={styles.label}>Quantity (L)</Text>
      <RNPickerSelect
        onValueChange={setQuantity}
        value={quantity}
        placeholder={{ label: 'Select quantity...', value: '' }}
        items={quantityOptions}
        style={{ inputIOS: styles.input, inputAndroid: styles.input }}
        disabled={isSubmitting}
      />

      {quantityOptions.length === 0 && (
        <Text style={{ color: 'red', marginBottom: 10 }}>
          No available quantity options. Remaining capacity is too low.
        </Text>
      )}

      {isSubmitting ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <Button
          title="Submit Order"
          color={Colors.primary}
          onPress={handleSubmit}
          disabled={isSubmitting || quantityOptions.length === 0}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: Colors.background },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: Colors.textDark },
  label: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 4, color: Colors.textDark },
  infoText: { fontSize: 14, color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: 5, padding: 10, backgroundColor: '#fff', color: Colors.textDark, marginBottom: 10 },
});
