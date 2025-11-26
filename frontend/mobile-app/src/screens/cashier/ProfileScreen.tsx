import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { logout } from '../../utils/logout';
import { Colors } from '../../constants/theme';

export default function ProfileScreen() {
  const navigation = useNavigation();
  return (
    <View>
      <TouchableOpacity style={styles.logoutBtn} onPress={() => logout(navigation)}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  logoutBtn: {
    backgroundColor: Colors.primary,
    padding: 10,
    borderRadius: 5,
    margin: 20,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});