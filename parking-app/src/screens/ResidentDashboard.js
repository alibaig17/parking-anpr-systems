// src/screens/ResidentDashboard.js
import React, { useContext, useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axiosConfig";
import { format } from "date-fns";

export default function ResidentDashboard({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const [myGuests, setMyGuests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // fetch guest requests for current resident
  const fetchGuests = useCallback(async () => {
    if (!user || !user.token) {
      console.warn("No logged in user or token available");
      return;
    }
    setLoading(true);
    try {
      const res = await api.get("/guests/", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        timeout: 10000,
      });
      setMyGuests(res.data || []);
    } catch (e) {
      console.warn("Could not fetch guests:", e.response?.data || e.message);
      // if unauthorized, optionally prompt logout
      if (e.response?.status === 401) {
        Alert.alert(
          "Session expired",
          "Please login again.",
          [{ text: "OK", onPress: () => logout() }],
          { cancelable: false }
        );
      }
    } finally {
      setLoading(false);
    }
  }, [user, logout]);

  useEffect(() => {
    if (user) {
      fetchGuests();
    }
  }, [user, fetchGuests]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchGuests();
    setRefreshing(false);
  };

  const renderGuest = ({ item }) => (
    <View style={styles.guestRow}>
      <View>
        <Text style={styles.guestName}>
          {item.guest_name ?? "Guest"} — {item.plate_text}
        </Text>
        <Text style={styles.guestMeta}>
          {item.status} •{" "}
          {item.created_at ? format(new Date(item.created_at), "dd MMM yyyy, HH:mm") : "—"}
        </Text>
      </View>
      <View>
        {item.status === "pending" ? (
          <Text style={styles.pendingBadge}>Pending</Text>
        ) : (
          <Text style={styles.approvedBadge}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {user?.email ?? "Resident"}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("InviteGuest")}
          >
            <Text style={styles.actionText}>Invite Guest</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("GuestRequests")}
          >
            <Text style={styles.actionText}>My Requests</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.card, { marginTop: 16, flex: 1 }]}>
        <Text style={styles.cardTitle}>Recent Guest Requests</Text>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 20 }} />
        ) : myGuests.length === 0 ? (
          <Text style={styles.emptyText}>No recent requests</Text>
        ) : (
          <FlatList
            data={myGuests}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderGuest}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          />
        )}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => logout()}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", padding: 20 },
  title: { color: "#00ff80", fontSize: 20, fontWeight: "700", marginBottom: 12 },
  card: {
    backgroundColor: "#060606",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#073b2f",
  },
  cardTitle: { color: "#00ff80", fontWeight: "700", marginBottom: 8 },
  actionsRow: { flexDirection: "row", justifyContent: "space-between" },
  actionBtn: {
    backgroundColor: "#00ff80",
    padding: 12,
    borderRadius: 8,
    width: "48%",
    alignItems: "center",
  },
  actionText: { color: "#000", fontWeight: "700" },
  emptyText: { color: "#666", marginTop: 8 },
  guestRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#0a2a1c",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  guestName: { color: "#fff", fontWeight: "600" },
  guestMeta: { color: "#9fdcb0", fontSize: 12, marginTop: 4 },
  logoutBtn: { marginTop: 12, alignItems: "center" },
  logoutText: { color: "#ff6b6b" },
  pendingBadge: { color: "#fff", backgroundColor: "#444", padding: 6, borderRadius: 6 },
  approvedBadge: { color: "#000", backgroundColor: "#00ff80", padding: 6, borderRadius: 6 },
});
