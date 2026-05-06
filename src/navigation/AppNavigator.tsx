import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';

const Stack = createStackNavigator();

interface UserData {
  mobile: string | null;
  name: string | null;
  role: string | null;
}

interface Props {
  isLoggedIn: boolean | null;
  userData: UserData | null;
}

export default function AppNavigator({ isLoggedIn, userData }: Props) {
  if (isLoggedIn) {
    return (
      <Stack.Navigator>
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          initialParams={userData || { mobile: null, name: null, role: null }}
          options={{ 
            headerLeft: () => null,  // Fix: Use function instead of null
            title: 'Dashboard' 
          }}
        />
        <Stack.Screen 
          name="History" 
          component={HistoryScreen} 
          options={{ title: 'Attendance History' }}
        />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}