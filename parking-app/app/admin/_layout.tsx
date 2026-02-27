import { Tabs } from 'expo-router';
import React from 'react';

export default function AdminLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="AdminDashboard"
        options={{ title: "Approvals" }}
      />
      <Tabs.Screen
        name="SecurityPanel"
        options={{ title: "Security" }}
      />
    </Tabs>
  );
}