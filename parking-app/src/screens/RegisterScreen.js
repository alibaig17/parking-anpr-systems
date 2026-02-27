import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, TextInput, Button } from 'react-native-paper';
import api from '../api/axiosConfig';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'resident',
  });

  const handleRegister = async () => {
    try {
      await api.post('/users/register', form);
      alert('Registered! Wait for admin approval.');
      navigation.navigate('Login');
    } catch (error) {
      console.error(error.response?.data || error.message);
      alert('Registration failed.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>REGISTER</Text>

      {['name', 'email', 'phone', 'password'].map((field) => (
        <TextInput
          key={field}
          label={field.charAt(0).toUpperCase() + field.slice(1)}
          value={form[field]}
          secureTextEntry={field === 'password'}
          onChangeText={(val) => setForm({ ...form, [field]: val })}
          style={styles.input}
          mode="outlined"
          theme={{ colors: { primary: '#00FF88' } }}
        />
      ))}

      <Button
        mode="contained"
        onPress={handleRegister}
        style={styles.button}
        buttonColor="#00FF88"
        textColor="#0D0D0D"
      >
        REGISTER
      </Button>

      <Button
        onPress={() => navigation.navigate('Login')}
        textColor="#00FF88"
        style={{ marginTop: 10 }}
      >
        Back to Login
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    justifyContent: 'center',
    padding: 25,
  },
  title: {
    fontSize: 30,
    color: '#00FF88',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    marginBottom: 15,
    backgroundColor: '#1A1A1A',
  },
  button: {
    marginTop: 10,
    padding: 8,
    borderRadius: 12,
    shadowColor: '#00FF88',
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
});
