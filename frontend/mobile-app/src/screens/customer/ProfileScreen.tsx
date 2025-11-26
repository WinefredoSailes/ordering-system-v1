import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchUserInfo } from '../../utils/api';
import { logout } from '../../utils/logout';
import { Colors } from '../../constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../../navigation/ProfileStackNavigator';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { MEDIA_URL } from '../../constants/config';

export default function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();
  const [userInfo, setUserInfo] = useState<any | null>(null);
  const isFocused = useIsFocused();  // 

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await AsyncStorage.getItem('access_token');
        if (!token) throw new Error('No token found');
        const user = await fetchUserInfo(token);
        setUserInfo(user);
      } catch (err) {
        console.error('Failed to load user info', err);
      }
    };

    if (isFocused) {
      loadUser();
    }
  }, [isFocused]); // 👈 Use isFocused to reload user info when screen is focused


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.screenTitle}>My Profile</Text>

      {userInfo ? (
        <>
          {/* Account Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account Information</Text>
            {userInfo.profile_picture && (

              <View style={{ alignItems: 'center', marginBottom: 20 }}>
                <Image
                  source={{ uri: `${MEDIA_URL}${userInfo.profile_picture}` }}
                  style={styles.profileImage}

                />
              </View>
            )}

            <View style={styles.item}>
              <Text style={styles.label}>Username:</Text>
              <Text style={styles.value}>{userInfo.username}</Text>
            </View>
            <View style={styles.item}>
              <Text style={styles.label}>Full Name:</Text>
              <Text style={styles.value}>{userInfo.full_name || '-'}</Text>
            </View>
            <View style={styles.item}>
              <Text style={styles.label}>Role:</Text>
              <Text style={styles.value}>{userInfo.role}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact & Business</Text>
            <View style={styles.item}>
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{userInfo.email || '-'}</Text>
            </View>
            <View style={styles.item}>
              <Text style={styles.label}>Business Name:</Text>
              <Text style={styles.value}>{userInfo.business_name || '-'}</Text>
            </View>
            <View style={styles.item}>
              <Text style={styles.label}>Business Address:</Text>
              <Text style={styles.value}>{userInfo.business_address || '-'}</Text>
            </View>
            <View style={styles.item}>
              <Text style={styles.label}>Phone Number:</Text>
              <Text style={styles.value}>{userInfo.contact_number || '-'}</Text>
            </View>
            <View style={styles.item}>
              <Text style={styles.label}>Bio:</Text>
              <Text style={styles.value}>{userInfo.bio || '-'}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('UpdateProfileScreen', { userInfo })}
          >
            <Text style={styles.logoutButtonText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={() => logout(navigation)}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>

        </>
      ) : (
        <Text style={styles.loadingText}>Loading or failed to load user info.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: Colors.background,
    flexGrow: 1,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    marginBottom: 16,
  },


  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 30,
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    borderColor: Colors.border,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 12,
  },
  item: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: Colors.textDark,
    fontWeight: '600',
  },
  value: {
    fontSize: 16,
    color: '#546981',
    marginTop: 2,
  },
  editButton: {
    backgroundColor: Colors.danger,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  logoutButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 30,
    color: Colors.textDark,
  },
});
