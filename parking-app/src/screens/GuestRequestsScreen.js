// src/screens/GuestRequestsScreen.js
import React, { useContext, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axiosConfig';
import { colors } from '../theme'; // assume you have colors.background, .card, .text, .primary, .muted

function StatusPill({ status }) {
  const color =
    status === 'approved' ? '#2ee06a' :
    status === 'rejected' ? '#ff6b6b' :
    '#f0c84b'; // pending = yellowish

  return (
    <View style={[styles.pill, { backgroundColor: 'rgba(0,0,0,0.2)', borderColor: color }]}>
      <Text style={[styles.pillText, { color }]}>{status?.toUpperCase()}</Text>
    </View>
  );
}

export default function GuestRequestsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchGuests = useCallback(async () => {
    if (!user?.token) {
      setGuests([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/guests/', {
        headers: {
          Authorization: `Bearer ${user.token}`,
          Accept: 'application/json',
        },
        timeout: 20000,
      });
      setGuests(res.data || []);
    } catch (err) {
      console.error('Fetch guests error:', err.response?.data || err.message || err);
      Alert.alert('Error', 'Failed to fetch guest requests. Try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchGuests();
  }, [fetchGuests]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchGuests();
  };

  const renderItem = ({ item }) => {
    // item fields: id, plate_text, guest_name, phone, start_time, end_time, status, created_at
    const start = item.start_time ? new Date(item.start_time).toLocaleString() : '-';
    const end = item.end_time ? new Date(item.end_time).toLocaleString() : '-';
    const subtitle = `${item.guest_name || 'Guest'} • ${item.plate_text || '-'}`;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('GuestRequestDetail', { guestId: item.id })}
        activeOpacity={0.8}
      >
        <View style={styles.cardRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{subtitle}</Text>
            <Text style={styles.meta}>From: {start}</Text>
            <Text style={styles.meta}>To: {end}</Text>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <StatusPill status={item.status} />
            <Text style={styles.timeText}>
              {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const emptyComponent = () => {
    if (loading) {
      return null;
    }
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No guest requests yet.</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('InviteGuest')}
        >
          <Text style={styles.primaryButtonText}>Invite a Guest</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Your Requests</Text>

      {loading && guests.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={guests}
          keyExtractor={(g) => String(g.id)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 36 }}
          ListEmptyComponent={emptyComponent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '700',
    padding: 16,
    paddingTop: 22,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,255,128,0.12)',
    padding: 14,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  meta: {
    color: colors.muted || '#aaa',
    fontSize: 13,
    marginBottom: 2,
  },
  timeText: {
    color: colors.muted || '#9a9a9a',
    fontSize: 11,
    marginTop: 8,
  },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    marginBottom: 6,
  },
  pillText: {
    fontWeight: '700',
    fontSize: 12,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  emptyText: {
    color: colors.muted || '#999',
    fontSize: 16,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: '#000',
    fontWeight: '700',
  },
});
