import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import api from "../../src/api/axiosConfig";

export default function SecurityPanel() {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // 📷 Open Camera
  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required");
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!res.canceled) {
      setImage(res.assets[0].uri);
      scanPlate(res.assets[0]);
    }
  };

  // 🖼 Pick From Gallery
  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
    });

    if (!res.canceled) {
      setImage(res.assets[0].uri);
      scanPlate(res.assets[0]);
    }
  };

  // 🚗 Send to Backend
  const scanPlate = async (asset) => {
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", {
      uri: asset.uri,
      type: "image/jpeg",
      name: "plate.jpg",
    });

    try {
      const response = await api.post("/entry/scan", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const data = response.data;
      setResult(data);

      const decision = data.decision || data.status;

      const isAllowed =
        decision === "allowed_registered_vehicle" ||
        decision === "allowed_approved_guest";

      if (isAllowed) {
        Alert.alert("Access Granted ✅", "Gate Opening...");

        // Optional gate trigger
        try {
          await api.post("/gate/open");
        } catch (e) {
          console.log("Gate trigger failed (optional)");
        }
      } else if (decision === "no_plate_detected") {
        Alert.alert("No Plate Detected");
      } else {
        Alert.alert("Access Denied ❌", "Vehicle Not Registered");
      }
    } catch (err) {
      Alert.alert("Error", "Scan failed");
      console.log(err);
    }

    setLoading(false);
  };

  const getStatusColor = () => {
    if (!result) return "#fff";

    const decision = result.decision || result.status;

    if (
      decision === "allowed_registered_vehicle" ||
      decision === "allowed_approved_guest"
    ) {
      return "#00ff80"; // green
    }

    return "#ff4444"; // red
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Security Panel</Text>

      <TouchableOpacity style={styles.button} onPress={openCamera}>
        <Text style={styles.btnText}>📷 Take Photo</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.btnText}>🖼 Upload Photo</Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color="#00ff80" />}

      {image && <Image source={{ uri: image }} style={styles.preview} />}

      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultText}>
            Plate: {result.plate_text || "Not Detected"}
          </Text>

          <Text
            style={[
              styles.resultText,
              { color: getStatusColor(), fontWeight: "bold" },
            ]}
          >
            {result.decision || result.status}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  title: {
    color: "#00ff80",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#00ff80",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  btnText: {
    color: "#000",
    fontWeight: "bold",
    textAlign: "center",
  },
  preview: {
    width: "100%",
    height: 250,
    marginTop: 20,
    borderRadius: 10,
  },
  resultBox: {
    marginTop: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: "#00ff80",
    borderRadius: 10,
  },
  resultText: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 5,
  },
});