import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Button,
  ScrollView,
  RefreshControl,
  Pressable,
  Image,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { CustomerStackParamList } from '../../navigation/types';
import { fetchOrderById, uploadPaymentProof } from '../../utils/api';
import { Colors } from '../../constants/theme';
import ImageViewing from 'react-native-image-viewing';
import * as ImagePicker from 'expo-image-picker';
import type { Order } from '../../types';

type RouteProps = RouteProp<CustomerStackParamList, 'OrderDetailsScreen'>;

export default function OrderDetailsScreen() {
  const route = useRoute<RouteProps>();
  const { orderId } = route.params;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [deliveryModalVisible, setDeliveryModalVisible] = useState(false);

  const loadOrder = useCallback(async () => {
    let isMounted = true;
    setLoading(true);
    try {
      const data = await fetchOrderById(orderId);
      if (isMounted) setOrder(data);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load order details.');
    } finally {
      if (isMounted) setLoading(false);
      if (isMounted) setRefreshing(false);
    }
    return () => { isMounted = false; };
  }, [orderId]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchOrderById(orderId);
        if (isMounted) setOrder(data);
      } catch (err) {
        console.error(err);
        Alert.alert('Error', 'Failed to load order details.');
      } finally {
        if (isMounted) setLoading(false);
        if (isMounted) setRefreshing(false);
      }
    })();
    return () => { isMounted = false; };
  }, [orderId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrder();
    setRefreshing(false);
  }, [loadOrder]);

  const handleUploadProof = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission denied', 'Camera roll access is required.');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled && result.assets?.length) {
      const image = result.assets[0];
      try {
        setUploading(true);
        await uploadPaymentProof(orderId, image.uri);
        Alert.alert('Success', 'Payment proof uploaded.');
        setOrder(prev => prev ? { ...prev, payment_proof: image.uri } : null);
      } catch (err) {
        console.error(err);
        Alert.alert('Upload failed', 'Try again later.');
      } finally { setUploading(false); }
    }
  }, [orderId]);

  if (loading || !order) return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.loadingText}>Loading order details...</Text>
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Purchase Order #{order.id}</Text>
        <Text>Fuel Type: {order.fuel_type.toUpperCase()}</Text>
        <Text>Tanker: {order.tanker?.name || 'N/A'}</Text>
        <Text>Compartment #: {order.compartment?.compartment_number || 'N/A'}</Text>
        <Text>Quantity: {order.quantity} L</Text>
        <Text>Order Date: {new Date(order.order_date).toLocaleString()}</Text>
        <Text>Delivery Status: {order.delivery_status}</Text>
        <Text>Payment Status: {order.status}</Text>

        <View style={styles.proofsRow}>
          <View style={styles.proofContainer}>
            <Text>Payment Proof:</Text>
            {order.payment_proof ? (
              <>
                <Pressable onPress={() => setPaymentModalVisible(true)}>
                  <Image source={{ uri: order.payment_proof }} style={styles.proofImage} />
                </Pressable>
                <ImageViewing images={[{ uri: order.payment_proof }]} imageIndex={0} visible={paymentModalVisible} onRequestClose={() => setPaymentModalVisible(false)} />
              </>
            ) : (
              <Button title={uploading ? 'Uploading...' : 'Upload Payment Proof'} onPress={handleUploadProof} disabled={uploading} color={Colors.primary} />
            )}
          </View>

          <View style={styles.proofContainer}>
            <Text>Delivery Proof:</Text>
            {order.delivery_proof ? (
              <>
                <Pressable onPress={() => setDeliveryModalVisible(true)}>
                  <Image source={{ uri: order.delivery_proof }} style={styles.proofImage} />
                </Pressable>
                <ImageViewing images={[{ uri: order.delivery_proof }]} imageIndex={0} visible={deliveryModalVisible} onRequestClose={() => setDeliveryModalVisible(false)} />
              </>
            ) : (<Text style={styles.missingProofText}>Not uploaded</Text>)}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, backgroundColor: Colors.background },
  container: { padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: 10, color: Colors.textDark },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: Colors.textDark },
  proofsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 20, flexWrap: 'wrap' },
  proofContainer: { width: '48%' },
  proofImage: { width: '100%', height: 200, marginTop: 10, borderRadius: 10, resizeMode: 'cover', borderColor: Colors.border, borderWidth: 1 },
  missingProofText: { fontStyle: 'italic', color: '#888', marginTop: 10 },
});
