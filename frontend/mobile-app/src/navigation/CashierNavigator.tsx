import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CashierTabNavigator from './CashierTabNavigator';
import OrderDetailsScreen from '../screens/cashier/OrderDetailsScreen';

export type CashierStackParamList = {
  Tabs: undefined;
  OrderDetails: { orderId: number };   // ✅ FIX here
};

const Stack = createNativeStackNavigator<CashierStackParamList>();

export default function CashierNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={CashierTabNavigator} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
    </Stack.Navigator>
  );
}
