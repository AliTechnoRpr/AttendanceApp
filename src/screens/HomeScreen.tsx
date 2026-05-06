import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { punchIn, punchOut } from '../services/api';
import { getUserMobile } from '../utils/storage';
import type { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  History: { mobile: string };
  Login: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
  route: any;
}

export default function HomeScreen({ navigation, route }: Props) {
  const { name, mobile: routeMobile } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [location, setLocation] = useState<{lat: number; lng: number} | null>(null);
  const [mobile, setMobile] = useState<string>('');

  useEffect(() => {
    getMobileNumber();
    requestLocationPermission();
  }, []);

  const getMobileNumber = async () => {
    const userMobile = await getUserMobile();
    setMobile(userMobile || routeMobile || '');
  };

  const requestLocationPermission = async () => {
    Geolocation.requestAuthorization('whenInUse');
    
    Geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (error) => {
        console.log(error);
        Alert.alert('Location Error', 'Unable to get location');
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handlePunchIn = async () => {
    if (!location) {
      Alert.alert('Error', 'Getting location... Please wait');
      return;
    }

    if (!mobile) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    
    const result = await punchIn(mobile, timeString, location.lat, location.lng);
    setLoading(false);

    if (result.status === 'success') {
      setIsPunchedIn(true);
      Alert.alert('Success', result.message || 'IN punched successfully');
    } else {
      Alert.alert('Failed', result.message || 'Failed to punch IN');
    }
  };

  const handlePunchOut = async () => {
    if (!mobile) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    
    const result = await punchOut(mobile, timeString);
    setLoading(false);

    if (result.status === 'success') {
      setIsPunchedIn(false);
      Alert.alert('Success', result.message || 'OUT punched successfully');
    } else {
      Alert.alert('Failed', result.message || 'Failed to punch OUT');
    }
  };

  const handleLogout = async () => {
    const { logoutUser } = require('../utils/storage');
    await logoutUser();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' as never }],
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome, {name || 'User'}!</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusLabel}>Today's Status</Text>
        <Text style={[styles.status, isPunchedIn ? styles.inStatus : styles.outStatus]}>
          {isPunchedIn ? '✅ IN - Working' : '⭕ OUT - Not started'}
        </Text>
        
        {location && (
          <Text style={styles.location}>
            📍 Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
          </Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.punchButton, isPunchedIn && styles.disabledButton]}
          onPress={handlePunchIn}
          disabled={loading || isPunchedIn}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Punch IN</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.punchButton, styles.outButton, (!isPunchedIn) && styles.disabledButton]}
          onPress={handlePunchOut}
          disabled={loading || !isPunchedIn}>
          <Text style={styles.buttonText}>Punch OUT</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => navigation.navigate('History', { mobile: mobile })}>
        <Text style={styles.historyText}>📋 View Attendance History</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  welcome: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  logoutButton: { backgroundColor: '#ff4444', padding: 10, borderRadius: 8 },
  logoutText: { color: '#fff', fontWeight: 'bold' },
  statusCard: { backgroundColor: '#fff', padding: 20, borderRadius: 15, marginBottom: 30, elevation: 3 },
  statusLabel: { fontSize: 16, color: '#666', textAlign: 'center' },
  status: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginTop: 10 },
  inStatus: { color: '#4CAF50' },
  outStatus: { color: '#FF5722' },
  location: { fontSize: 12, color: '#999', textAlign: 'center', marginTop: 15 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 30 },
  punchButton: { backgroundColor: '#4CAF50', padding: 15, borderRadius: 10, flex: 0.4, alignItems: 'center' },
  outButton: { backgroundColor: '#FF5722' },
  disabledButton: { backgroundColor: '#ccc', opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  historyButton: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  historyText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});