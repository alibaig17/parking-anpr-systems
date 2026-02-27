// src/navigation/AppNavigator.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Adjust these imports to match your project structure
import ResidentDashboard from '../screens/ResidentDashboard';
import InviteGuestScreen from '../screens/InviteGuestScreen';
import GuestRequestsScreen from '../screens/GuestRequestsScreen';

const Stack = createNativeStackNavigator();

// Centralized screen options for the dark green theme
const commonScreenOptions = {
  headerShown: false, // keep false as you had it; set true to show header
  animation: 'slide_from_right',
  gestureEnabled: true,
  gestureDirection: 'horizontal',
  // appearance when headers are enabled:
  headerStyle: {
    backgroundColor: '#000', // black
  },
  headerTintColor: '#00ff80', // green for back button / title
  headerTitleStyle: {
    fontWeight: '700',
  },
  // card / screen background
  contentStyle: {
    backgroundColor: '#000',
  }
};

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="ResidentDashboard"
      screenOptions={commonScreenOptions}
    >
      <Stack.Screen
        name="ResidentDashboard"
        component={ResidentDashboard}
        options={{ title: 'Dashboard' }}
      />

      <Stack.Screen
        name="InviteGuest"
        component={InviteGuestScreen}
        options={{ title: 'Invite Guest' }}
      />

      <Stack.Screen
        name="GuestRequests"
        component={GuestRequestsScreen}
        options={{ title: 'Guest Requests' }}
      />
    </Stack.Navigator>
  );
}
