//utils/api.ts
import { API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import type { NavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types'; //
import { getValidAccessToken } from './token';
import type { OrderPayload } from '../types';


export const loginUser = async (username: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.detail || 'Login failed');
  }

  return response.json(); // { access, refresh }
};

export const fetchUserInfo = async (
  _unused?: string,
  navigation?: NativeStackNavigationProp<RootStackParamList>
): Promise<any> => {
  const token = await getValidAccessToken();

  if (!token) {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
    if (navigation) navigation.replace('Login');
    throw new Error('Session expired');
  }

  const response = await fetch(`${API_BASE_URL}accounts/user/`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) throw new Error('Failed to fetch user info');
  return await response.json();
};

export const fetchCustomerOrders = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}orders/orders/`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) throw new Error('Failed to fetch customer orders');
  const data = await response.json();
  return data.results ?? data;
};

export const fetchTankers = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}tankers/tankers/`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) throw new Error('Failed to fetch tankers');
  return await response.json();
};

export const fetchCompartments = async (tankerId: number) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}tankers/compartments/?tanker=${tankerId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) throw new Error('Failed to fetch compartments');
  return await response.json();
};


export const submitOrder = async (orderData: OrderPayload) => {
  console.log('[submitOrder] Sending order payload:', orderData);

  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}orders/orders/`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });

  const text = await response.text();
  let data;

  try {
    data = JSON.parse(text);
  } catch {
    console.error('[submitOrder] Bad JSON response:', text);
    throw new Error('Invalid JSON response from server');
  }

  console.log('[submitOrder] Response status:', response.status);
  console.log('[submitOrder] Parsed response data:', data);

  if (!response.ok) {
    console.error('[submitOrder] Error response:', data);
    throw new Error(data.detail || 'Order failed');
  }

  return data;
};


export const fetchOrderById = async (orderId: number) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}orders/orders/${orderId}/`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) throw new Error('Failed to fetch order');
  return await response.json();
};

export const uploadPaymentProof = async (orderId: number, fileUri: string) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const formData = new FormData();
  formData.append('payment_proof', {
    uri: fileUri,
    name: `proof_${orderId}.jpg`,
    type: 'image/jpeg',
  } as any);

  const response = await fetch(`${API_BASE_URL}orders/orders/${orderId}/upload-proof/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      // 'Content-Type': 'multipart/form-data',
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('Upload error:', errText);
    throw new Error('Failed to upload proof');
  }

  return await response.json();
};

export const updateUserProfile = async (profileData: FormData) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}accounts/user/update/`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      // remove Content-Type completely
    },
    body: profileData,
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[updateUserProfile] Error response:', errText);
    throw new Error('Failed to update profile');
  }

  return await response.json();
};


export const fetchCashierOrders = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}orders/orders/`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  }
  );
  console.log('fetchCashierOrders function loaded');

  if (!response.ok) throw new Error('Failed to fetch cashier orders');
  const data = await response.json();
  return data.results ?? data;
};


// DRIVER FUNCTIONS

// Fetch orders assigned to the logged-in driver
export const fetchDriverOrders = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}orders/orders/driver-orders/`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) throw new Error('Failed to fetch driver orders');
  const data = await response.json();
  return data.results ?? data;
};

// Confirm delivery (upload delivery proof and mark delivered)
export const confirmDelivery = async (
  orderId: number,
  fileUri: string,
  deliveredAt: string // e.g. new Date().toISOString()
) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const formData = new FormData();
  formData.append('delivery_proof', {
    uri: fileUri,
    name: `delivery_${orderId}.jpg`,
    type: 'image/jpeg',
  } as any);
  formData.append('delivered_at', deliveredAt);

  const response = await fetch(`${API_BASE_URL}orders/orders/${orderId}/confirm-delivery/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      // ⚠️ no manual Content-Type for FormData
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[confirmDelivery] Error:', errText);
    throw new Error('Failed to confirm delivery');
  }

  return await response.json();
};

// Update delivery status manually (without proof upload)
export const updateDeliveryStatus = async (orderId: number, status: 'delivered' | 'undelivered') => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const response = await fetch(`${API_BASE_URL}orders/orders/${orderId}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ delivery_status: status }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[updateDeliveryStatus] Error:', errText);
    throw new Error('Failed to update delivery status');
  }

  return await response.json();
};
