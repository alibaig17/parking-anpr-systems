import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AdminDashboard from '../../app/admin/AdminDashboard';
import SecurityPanel from '../../app/admin/SecurityPanel';

const Tab = createBottomTabNavigator();

export default function AdminTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Approvals"
        component={AdminDashboard}
      />
      <Tab.Screen
        name="Security"
        component={SecurityPanel}
      />
    </Tab.Navigator>
  );
}