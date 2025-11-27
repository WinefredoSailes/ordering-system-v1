import { API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { getValidAccessToken } from './token';
import type { OrderPayload } from '../types';

async function fetchJSON(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  const text = await response.text();
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    console.error('[fetchJSON] Invalid JSON:', text);
    throw new Error('Invalid JSON response from server');
  }

  if (!response.ok) {
    console.error('[fetchJSON] Error response:', data);
    throw new Error(data.detail || 'Request failed');
  }

  return data;
}

export const loginUser = async (username: string, password: string) => {
  return fetchJSON(`${API_BASE_URL}token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
};

export const fetchUserInfo = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');
  return fetchJSON(`${API_BASE_URL}accounts/user/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const fetchCustomerOrders = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');
  return fetchJSON(`${API_BASE_URL}orders/orders/`, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
};

export const fetchTankers = async () => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');
  return fetchJSON(`${API_BASE_URL}tankers/tankers/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const fetchCompartments = async (tankerId: number) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');
  return fetchJSON(`${API_BASE_URL}tankers/compartments/?tanker=${tankerId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const submitOrder = async (orderData: OrderPayload) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  return fetchJSON(`${API_BASE_URL}orders/orders/`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });
};

export const fetchOrderById = async (orderId: number) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');
  return fetchJSON(`${API_BASE_URL}orders/orders/${orderId}/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const uploadPaymentProof = async (orderId: number, fileUri: string) => {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Unauthorized');

  const formData = new FormData();
  formData.append('payment_proof', { uri: fileUri, name: `proof_${orderId}.jpg`, type: 'image/jpeg' } as any);

  return fetchJSON(`${API_BASE_URL}orders/orders/${orderId}/upload-proof/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
};
