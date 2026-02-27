import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axiosConfig";

// ✅ Core Invite Guest Screen
export default function InviteGuestScreen({ navigation }) {
  const { user } = useContext(AuthContext);

  const [guestName, setGuestName] = useState("");
  const [plate, setPlate] = useState("");
  const [phone, setPhone] = useState("");
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date(Date.now() + 60 * 60 * 1000)); // +1 hour default

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // ✅ Send Guest Invite
  const handleInvite = async () => {
    if (!guestName || !plate || !phone) {
      Alert.alert("⚠️ Missing Fields", "Please fill in all details.");
      return;
    }

    try {
      const payload = {
        plate_text: plate.trim().toUpperCase(),
        guest_name: guestName.trim(),
        phone: phone.trim(),
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
      };

      console.log("📤 Sending Invite Payload:", payload);

      const res = await api.post("/guests/", payload, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });

      console.log("✅ Invite Created:", res.data);
      Alert.alert("✅ Success", "Guest invite created successfully!");
      navigation.goBack();
    } catch (err) {
      console.error("❌ Error:", err.response?.data || err.message);
      Alert.alert(
        "❌ Error",
        err.response?.data?.detail || "Failed to send invite."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invite a Guest 🚗</Text>

      {/* Guest Name */}
      <TextInput
        placeholder="Guest Name"
        placeholderTextColor="#00ff80a0"
        style={styles.input}
        value={guestName}
        onChangeText={setGuestName}
      />

      {/* Vehicle Plate */}
      <TextInput
        placeholder="Vehicle Plate (e.g., MH12AB1234)"
        placeholderTextColor="#00ff80a0"
        style={styles.input}
        value={plate}
        onChangeText={setPlate}
        autoCapitalize="characters"
      />

      {/* Phone */}
      <TextInput
        placeholder="Phone Number"
        placeholderTextColor="#00ff80a0"
        keyboardType="phone-pad"
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
      />

      {/* Start Time Picker */}
      <TouchableOpacity
        onPress={() => setShowStartPicker(true)}
        style={styles.timeButton}
      >
        <Text style={styles.timeText}>
          🕒 Start: {startTime.toLocaleString()}
        </Text>
      </TouchableOpacity>

      {showStartPicker && (
        <DateTimePicker
          value={startTime}
          mode="datetime"
          display="default"
          onChange={(event, date) => {
            setShowStartPicker(false);
            if (date) setStartTime(date);
          }}
        />
      )}

      {/* End Time Picker */}
      <TouchableOpacity
        onPress={() => setShowEndPicker(true)}
        style={styles.timeButton}
      >
        <Text style={styles.timeText}>⏰ End: {endTime.toLocaleString()}</Text>
      </TouchableOpacity>

      {showEndPicker && (
        <DateTimePicker
          value={endTime}
          mode="datetime"
          display="default"
          onChange={(event, date) => {
            setShowEndPicker(false);
            if (date) setEndTime(date);
          }}
        />
      )}

      {/* Send Invite Button */}
      <TouchableOpacity style={styles.inviteButton} onPress={handleInvite}>
        <Text style={styles.inviteText}>Send Invite</Text>
      </TouchableOpacity>

      {/* Back Button */}
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>⬅ Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

// =====================
// 🎨 Dark Green Theme
// =====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
    justifyContent: "center",
  },
  title: {
    color: "#00ff80",
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 25,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#111",
    color: "#fff",
    borderWidth: 1,
    borderColor: "#00ff80",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  timeButton: {
    backgroundColor: "#111",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    borderColor: "#00ff80",
    borderWidth: 1,
  },
  timeText: {
    color: "#00ff80",
    fontSize: 14,
  },
  inviteButton: {
    backgroundColor: "#00ff80",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  inviteText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },
  backText: {
    color: "#00ff80",
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
  },
});
