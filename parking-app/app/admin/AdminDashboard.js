import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import api from '../../src/api/axiosConfig';

export default function AdminDashboard() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const res = await api.get('/guests/pending');
      setGuests(res.data || []);
    } catch (e) {
      Alert.alert('Error', 'Failed to load approvals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const updateStatus = async (id, action) => {
    try {
      await api.post(`/guests/${id}/${action}`);
      fetchPending();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.detail || 'Action failed');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.guest_name}</Text>
      <Text style={styles.text}>Plate: {item.plate_text}</Text>
      <Text style={styles.text}>
        Time: {new Date(item.start_time).toLocaleString()}
      </Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={styles.approve}
          onPress={() => updateStatus(item.id, 'approve')}
        >
          <Text style={styles.btnText}>Approve</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.reject}
          onPress={() => updateStatus(item.id, 'reject')}
        >
          <Text style={styles.btnText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Approvals</Text>

      {loading ? (
        <ActivityIndicator color="#00ff80" />
      ) : (
        <FlatList
          data={guests}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  title: { color: '#00ff80', fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  card: {
    borderWidth: 1,
    borderColor: '#00ff80',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  name: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  text: { color: '#aaa', fontSize: 13 },
  row: { flexDirection: 'row', marginTop: 10, justifyContent: 'space-between' },
  approve: { backgroundColor: '#00ff80', padding: 10, borderRadius: 6 },
  reject: { backgroundColor: '#ff4444', padding: 10, borderRadius: 6 },
  btnText: { color: '#000', fontWeight: 'bold' },
});