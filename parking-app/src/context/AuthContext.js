import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axiosConfig';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ==========================
  // ✅ LOGIN FUNCTION (FIXED)
  // ==========================
  const login = async (email, password) => {
    try {
      console.log('Attempting login for:', email);

      const res = await api.post(
        '/users/login_json',
        { email, password },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          timeout: 20000,
        }
      );

      if (!res?.data?.access_token) {
        console.error('⚠️ No access_token in response:', res?.data);
        return null;
      }

      const { access_token, token_type } = res.data;
      console.log('✅ Received token');

      // 🔑 Decode JWT
      const decoded = jwtDecode(access_token);
      console.log('🧩 Decoded JWT:', decoded);

      // ✅ BUILD USER OBJECT (IMPORTANT)
      const userInfo = {
        id: decoded.user_id || decoded.sub || decoded.id || null,
        email,
        role: decoded.role || 'resident', // 👈 REQUIRED
        token: access_token,
        tokenType: token_type,
      };

      console.log('👤 Logged in user:', userInfo);

      // Save user
      setUser(userInfo);
      await AsyncStorage.setItem('user', JSON.stringify(userInfo));
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;

      // 🔴 RETURN USER OBJECT (NOT BOOLEAN)
      return userInfo;
    } catch (error) {
      console.error(
        '❌ Login failed:',
        error.response?.data || error.message || 'Unknown error'
      );
      return null;
    }
  };

  // ==========================
  // ✅ LOGOUT
  // ==========================
  const logout = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem('user');
      delete api.defaults.headers.common['Authorization'];
      console.log('✅ Logged out');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  };

  // ==========================
  // ✅ AUTO LOAD USER
  // ==========================
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('user');
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser(parsed);
          api.defaults.headers.common['Authorization'] = `Bearer ${parsed.token}`;
          console.log('✅ Session restored:', parsed.email);
        }
      } catch (e) {
        console.error('❌ Restore error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};