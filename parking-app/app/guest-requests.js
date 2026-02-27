import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from '../src/context/AuthContext';
import api from '../src/api/axiosConfig';

export default function GuestRequestsScreen() {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/guests/');
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('❌ Failed to load requests:', err.response?.data || err.message);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchRequests();
  }, [user]);

  const renderItem = ({ item }) => {
    const status = item.status?.toLowerCase();

    return (
      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.guest_name}</Text>
          <Text style={styles.plate}>🚗 {item.plate_text}</Text>
          <Text style={styles.time}>
            {new Date(item.start_time).toLocaleString()} →{' '}
            {new Date(item.end_time).toLocaleString()}
          </Text>
        </View>

        <Text
          style={[
            styles.status,
            status === 'approved'
              ? styles.approved
              : status === 'rejected'
              ? styles.rejected
              : styles.pending,
          ]}
        >
          {status?.toUpperCase()}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Guest Requests</Text>

      {loading ? (
        <ActivityIndicator color="#00ff80" size="large" />
      ) : requests.length === 0 ? (
        <Text style={styles.empty}>No guest requests found</Text>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>⬅ Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  title: {
    color: '#00ff80',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00ff80',
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  plate: {
    color: '#00ff80',
    marginTop: 4,
  },
  time: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
  },
  status: {
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    fontSize: 12,
  },
  approved: {
    backgroundColor: '#003d1a',
    color: '#00ff80',
  },
  rejected: {
    backgroundColor: '#3d0000',
    color: '#ff6b6b',
  },
  pending: {
    backgroundColor: '#3a2200',
    color: '#ffaa00',
  },
  empty: {
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
  backBtn: {
    alignItems: 'center',
    marginTop: 10,
  },
  backText: {
    color: '#00ff80',
  },
});