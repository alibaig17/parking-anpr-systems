import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ResidentDashboard from '../screens/ResidentDashboard';

const Tab = createBottomTabNavigator();

export default function ResidentTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="ResidentDashboard" component={ResidentDashboard} />
    </Tab.Navigator>
  );
}
