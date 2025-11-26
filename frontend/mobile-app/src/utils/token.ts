// utils/token.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@env';

export const getValidAccessToken = async (): Promise<string | null> => {
  let accessToken = await AsyncStorage.getItem('access_token');
  const refreshToken = await AsyncStorage.getItem('refresh_token');

  if (!accessToken || !refreshToken) return null;

  // Optionally check token validity with lightweight endpoint (like /accounts/user/)
  const test = await fetch(`${API_BASE_URL}accounts/user/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (test.status === 200) return accessToken;

  // Try refresh
  const refreshResponse = await fetch(`${API_BASE_URL}token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: refreshToken }),
  });

  if (!refreshResponse.ok) {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
    return null;
  }

  const data = await refreshResponse.json();
  await AsyncStorage.setItem('access_token', data.access);
  return data.access;
};
