import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Button,
  Alert,
  Pressable,
  Image,
  ScrollView,
  RefreshControl,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { CustomerStackParamList } from '../../navigation/types';
import { fetchOrderById, uploadPaymentProof } from '../../utils/api';
import { Colors } from '../../constants/theme';
import type { TextStyle } from 'react-native';
import ImageViewing from 'react-native-image-viewing';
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

  const loadOrder = async () => {
    try {
      const data = await fetchOrderById(orderId);
      setOrder(data);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load order details.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const onRefresh = () => {
    setRefreshing(true);
    loadOrder();
  };

  const handleUploadProof = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission denied', 'Camera roll access is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length) {
      const image = result.assets[0];
      try {
        setUploading(true);
        await uploadPaymentProof(orderId, image.uri);
        Alert.alert('Success', 'Payment proof uploaded.');
        setOrder((prev) =>
          prev ? { ...prev, payment_proof: image.uri } : null
        );
      } catch (err) {
        console.error(err);
        Alert.alert('Upload failed', 'Try again later.');
      } finally {
        setUploading(false);
      }
    }
  };

  const getFuelStyle = (fuelType: string): TextStyle => {
    switch (fuelType.toLowerCase()) {
      case 'diesel':
        return { color: Colors.fuelDiesel, fontWeight: 'bold' };
      case 'regular':
        return { color: Colors.fuelRegular, fontWeight: 'bold' };
      case 'premium':
        return { color: Colors.fuelPremium, fontWeight: 'bold' };
      default:
        return { color: Colors.textDark };
    }
  };

  if (loading || !order) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.container}>
        <Text style={styles.title}>Purchase Order #{order.id}</Text>

        <Text style={styles.label}>
          Fuel Type:{' '}
          <Text style={[styles.value, getFuelStyle(order.fuel_type)]}>
            {order.fuel_type.toUpperCase()}
          </Text>
        </Text>
        {order.tanker && (
          <Text style={styles.label}>
            Tanker Assigned: <Text style={styles.value}>{order.tanker.name}</Text>
          </Text>
        )}

        {order.compartment && (
          <Text style={styles.label}>
            Compartment #: <Text style={styles.value}>{order.compartment.compartment_number}</Text>
          </Text>
        )}


        <Text style={styles.label}>
          Quantity: <Text style={styles.value}>{order.quantity} L</Text>
        </Text>

        <Text style={styles.label}>
          Order Date:{' '}
          <Text style={styles.value}>
            {new Date(order.order_date).toLocaleString()}
          </Text>
        </Text>

        <Text style={styles.label}>
          Delivery Status:{' '}
          <Text style={styles.value}>{order.delivery_status}</Text>
        </Text>

        <Text style={styles.label}>
          Payment Status: <Text style={styles.value}>{order.status}</Text>
        </Text>

        {/* Side-by-Side Proofs */}
        <View style={styles.proofsRow}>
          {/* Payment Proof */}
          <View style={styles.proofContainer}>
            <Text style={styles.label}>Payment Proof:</Text>
            {order.payment_proof ? (
              <>
                <Pressable onPress={() => setPaymentModalVisible(true)}>
                  <Image source={{ uri: order.payment_proof }} style={styles.proofImage} />
                </Pressable>
                <ImageViewing
                  images={[{ uri: order.payment_proof }]}
                  imageIndex={0}
                  visible={paymentModalVisible}
                  onRequestClose={() => setPaymentModalVisible(false)}
                  presentationStyle="fullScreen"
                />
              </>
            ) : (
              <Button
                title={uploading ? 'Uploading...' : 'Upload Payment Proof'}
                onPress={handleUploadProof}
                disabled={uploading}
                color={Colors.primary}
              />
            )}
          </View>

          {/* Delivery Proof */}
          <View style={styles.proofContainer}>
            <Text style={styles.label}>Delivery Proof:</Text>
            {order.delivery_proof ? (
              <>
                <Pressable onPress={() => setDeliveryModalVisible(true)}>
                  <Image source={{ uri: order.delivery_proof }} style={styles.proofImage} />
                </Pressable>
                <ImageViewing
                  images={[{ uri: order.delivery_proof }]}
                  imageIndex={0}
                  visible={deliveryModalVisible}
                  onRequestClose={() => setDeliveryModalVisible(false)}
                  presentationStyle="fullScreen"
                />
              </>
            ) : (
              <Text style={styles.missingProofText}>Not uploaded</Text>
            )}
          </View>
        </View>

        {/* Rating & Feedback */}
        <View style={styles.ratingSection}>
          <Text style={styles.label}>Rate This Delivery:</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Text key={star} style={styles.star}>⭐</Text>
            ))}
          </View>
          <Text style={styles.feedbackNote}>Feedback: This delivery was smooth and timely.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: Colors.background,
  },
  container: {
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.textDark,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: Colors.textDark,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textDark,
    marginTop: 10,
  },
  value: {
    fontSize: 14,
    color: Colors.textDark,
  },
  proofsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 20,
    flexWrap: 'wrap',
  },
  proofContainer: {
    width: '48%',
  },
  proofImage: {
    width: '100%',
    height: 200,
    marginTop: 10,
    borderRadius: 10,
    resizeMode: 'cover',
    borderColor: Colors.border,
    borderWidth: 1,
  },
  missingProofText: {
    fontStyle: 'italic',
    color: '#888',
    marginTop: 10,
  },
  ratingSection: {
    marginTop: 30,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  starsRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  star: {
    fontSize: 28,
    marginRight: 8,
  },
  feedbackNote: {
    marginTop: 10,
    fontStyle: 'italic',
    color: '#888',
  },
});
