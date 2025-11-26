import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { updateUserProfile } from '../../utils/api';
import { Colors } from '../../constants/theme';

export default function UpdateProfileScreen({ route, navigation }: any) {
  const { userInfo } = route.params;
  const [form, setForm] = useState({ ...userInfo });
  const [imageUri, setImageUri] = useState<string | null>(
    userInfo.profile_picture || null
  );

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    const formData = new FormData();

    Object.keys(form).forEach((key) => {
      if (key !== 'profile_picture' && form[key] !== null && form[key] !== undefined) {
        formData.append(key, String(form[key]));
      }
    });

    if (imageUri && !imageUri.startsWith('/media/')) {
      formData.append('profile_picture', {
        uri: imageUri,
        name: 'profile.jpg',
        type: 'image/jpeg',
      } as any);
    }


    console.log('[handleSave] FormData parts:', (formData as any)._parts);

    try {
      await updateUserProfile(formData);
      Alert.alert('Success', 'Profile updated!');
      navigation.goBack();
    } catch (err) {
      console.error('[handleSave] error:', err);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Edit Profile</Text>

      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
      <Button title="Change Profile Picture" onPress={pickImage} color={Colors.primary} />

      {[
        { key: 'full_name', label: 'Full Name' },
        { key: 'business_name', label: 'Business Name' },
        { key: 'business_address', label: 'Business Address' },
        { key: 'contact_number', label: 'Contact Number' },
        { key: 'bio', label: 'Bio' },
      ].map((item) => (
        <View key={item.key} style={styles.inputGroup}>
          <Text style={styles.label}>{item.label}</Text>
          <TextInput
            value={form[item.key] || ''}
            onChangeText={(text) => setForm((prev: any) => ({ ...prev, [item.key]: text }))}
            style={styles.input}
          />
        </View>
      ))}

      <Button title="Save Changes" onPress={handleSave} color={Colors.primary} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flexGrow: 1, backgroundColor: Colors.background },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: Colors.textDark,
    textAlign: 'center',
  },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 14, color: Colors.textDark, marginBottom: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 8,
  },
  image: { width: 120, height: 120, borderRadius: 60, alignSelf: 'center', marginBottom: 12 },
});
