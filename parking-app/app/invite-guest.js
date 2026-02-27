// app/invite-guest.js
import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from '../src/context/AuthContext';
import api from '../src/api/axiosConfig';
import { colors } from '../src/theme';

export default function InviteGuestScreen() {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  const [guestName, setGuestName] = useState('');
  const [plate, setPlate] = useState('');
  const [phone, setPhone] = useState('');
  // simple default times: now and +2h
  const now = new Date();
  const plus2 = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const [startTime, setStartTime] = useState(now.toISOString());
  const [endTime, setEndTime] = useState(plus2.toISOString());

  const handleInvite = async () => {
    if (!guestName || !plate) {
      Alert.alert('Missing Fields', 'Please fill in guest name and plate.');
      return;
    }

    try {
      const payload = {
        plate_text: plate.trim().toUpperCase(),
        guest_name: guestName.trim(),
        phone: phone.trim() || null,
        start_time: startTime,
        end_time: endTime,
      };

      const res = await api.post('/guests/', payload, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });

      Alert.alert('Success', 'Guest invitation sent!');
      router.back();
    } catch (err) {
      console.error('Invite failed:', err.response?.data || err.message);
      Alert.alert('Error', err.response?.data?.detail || 'Failed to send invite');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invite Guest</Text>

      <TextInput
        style={styles.input}
        placeholder="Guest name"
        placeholderTextColor="#aaa"
        value={guestName}
        onChangeText={setGuestName}
      />
      <TextInput
        style={styles.input}
        placeholder="Vehicle plate"
        placeholderTextColor="#aaa"
        value={plate}
        onChangeText={setPlate}
        autoCapitalize="characters"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone (optional)"
        keyboardType="phone-pad"
        placeholderTextColor="#aaa"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={{ color: colors.text, marginTop: 8 }}>Start: {new Date(startTime).toLocaleString()}</Text>
      <Text style={{ color: colors.text, marginBottom: 12 }}>End: {new Date(endTime).toLocaleString()}</Text>

      <TouchableOpacity style={styles.button} onPress={handleInvite}>
        <Text style={styles.btnText}>Send Invite</Text>
      </TouchableOpacity>

      <TouchableOpacity style={{ marginTop: 12 }} onPress={() => router.back()}>
        <Text style={{ color: colors.primary }}>Go back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#000' },
  title: { color: '#00ff80', fontSize: 20, marginBottom: 16, textAlign: 'center' },
  input: {
    backgroundColor: '#0b0b0b',
    borderColor: '#00ff80',
    borderWidth: 1,
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#00ff80',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: '#000', fontWeight: '700' },
});
