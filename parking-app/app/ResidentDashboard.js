import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from '../src/context/AuthContext';
import api from '../src/api/axiosConfig';

export default function ResidentDashboard() {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);

  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ================= ROLE GUARD ================= */
  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      router.replace('/admin/AdminDashboard');
    }
  }, [user]);

  if (!user || user.role !== 'resident') {
    return (
      <View style={styles.container}>
        <ActivityIndicator color="#00ff80" />
      </View>
    );
  }

  const residentName = user.email?.split('@')[0] || 'Resident';
  const flatNumber = user.flat_no || 'A-101';

  /* ================= FETCH GUESTS ================= */
  const fetchGuests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/guests/');
      setGuests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(
        '❌ Failed to load guests:',
        err.response?.data || err.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);

  /* ================= ACTIONS ================= */
  const openInviteGuest = () => router.push('/invite-guest');
  const openGuestRequests = () => router.push('/guest-requests');

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  /* ================= RENDER ITEM ================= */
  const renderGuest = ({ item }) => (
    <View style={styles.requestCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.requestName}>{item.guest_name}</Text>
        <Text style={styles.requestType}>Plate: {item.plate_text}</Text>

        {/* ✅ ADDED: PARKING SLOT DISPLAY */}
        <Text style={styles.requestType}>
          Slot:{' '}
          {item.status === 'approved' && item.parking_slot_id
            ? `G${item.parking_slot_id}`
            : 'Pending'}
        </Text>

        <Text style={styles.requestTime}>
          {new Date(item.created_at || item.start_time).toLocaleString()}
        </Text>
      </View>

      <Text
        style={[
          styles.statusBadge,
          item.status === 'approved'
            ? styles.statusApproved
            : styles.statusPending,
        ]}
      >
        {item.status.toUpperCase()}
      </Text>
    </View>
  );

  /* ================= UI ================= */
  return (
    <View style={styles.container}>
      {/* TOP TOGGLE */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity style={[styles.toggleButton, styles.activeToggle]}>
          <Text style={styles.activeToggleText}>Resident Panel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toggleButton}>
          <Text style={styles.inactiveToggleText}>Security Panel</Text>
        </TouchableOpacity>
      </View>

      {/* WELCOME */}
      <View style={styles.card}>
        <Text style={styles.welcome}>Welcome, {residentName} 👋</Text>
        <Text style={styles.flat}>Flat No: {flatNumber}</Text>
      </View>

      {/* QUICK ACTIONS */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <TouchableOpacity style={styles.actionCard} onPress={openInviteGuest}>
        <Text style={styles.actionTitle}>🚗 Request Guest</Text>
        <Text style={styles.actionSubtitle}>
          Invite a guest & request parking access
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => Alert.alert('Coming soon', 'Family member feature')}
      >
        <Text style={styles.actionTitle}>👪 Add Family Member</Text>
        <Text style={styles.actionSubtitle}>Enable auto-entry</Text>
      </TouchableOpacity>

      {/* RECENT REQUESTS */}
      <Text style={styles.sectionTitle}>Recent Requests</Text>

      {loading ? (
        <ActivityIndicator color="#00ff80" style={{ marginTop: 20 }} />
      ) : guests.length === 0 ? (
        <Text style={styles.emptyText}>No guest requests</Text>
      ) : (
        <FlatList
          data={guests}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderGuest}
        />
      )}

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <TouchableOpacity>
          <Text style={styles.bottomText}>🏠 Home</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={openGuestRequests}>
          <Text style={styles.bottomText}>🔔 Requests</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Text style={styles.bottomText}>⏰ History</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.bottomText}>⚙️ Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 10,
  },
  toggleButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginHorizontal: 5,
  },
  activeToggle: { backgroundColor: '#00ff80' },
  activeToggleText: { color: '#000', fontWeight: 'bold' },
  inactiveToggleText: { color: '#00ff80' },

  card: {
    backgroundColor: '#0a0a0a',
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: '#00ff80',
  },
  welcome: { color: '#00ff80', fontSize: 22, fontWeight: 'bold' },
  flat: { color: '#bbb', marginTop: 5 },

  sectionTitle: {
    color: '#00ff80',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 10,
  },

  actionCard: {
    backgroundColor: '#0f0f0f',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#00ff80',
    marginBottom: 12,
  },
  actionTitle: { color: '#00ff80', fontWeight: 'bold', fontSize: 16 },
  actionSubtitle: { color: '#aaa', fontSize: 13 },

  requestCard: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00ff80',
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
  },
  requestName: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  requestType: { color: '#00ff80', fontSize: 14 },
  requestTime: { color: '#888', fontSize: 12 },

  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    fontWeight: 'bold',
    fontSize: 12,
  },
  statusApproved: { backgroundColor: '#003d1a', color: '#00ff80' },
  statusPending: { backgroundColor: '#3a2200', color: '#ffaa00' },

  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderColor: '#00ff80',
    paddingVertical: 10,
  },
  bottomText: { color: '#00ff80', fontWeight: '500' },
  emptyText: { color: '#666', marginTop: 10 },
});