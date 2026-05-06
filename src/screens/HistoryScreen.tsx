import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { getAttendanceHistory } from '../services/api';
import type { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  History: { mobile: string };
};

type HistoryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'History'>;

interface Props {
  navigation: HistoryScreenNavigationProp;
  route: any;
}

interface AttendanceRecord {
  date: string;
  inTime: string;
  outTime: string;
  status: string;
}

export default function HistoryScreen({ route }: Props) {
  const { mobile } = route.params;
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    const result = await getAttendanceHistory(mobile);
    if (result.status === 'success' && result.data) {
      setHistory(result.data);
    }
    setLoading(false);
  };

  const renderItem = ({ item }: { item: AttendanceRecord }) => (
    <View style={styles.card}>
      <Text style={styles.date}>📅 {item.date}</Text>
      <View style={styles.timeContainer}>
        <Text style={styles.time}>IN: {item.inTime}</Text>
        <Text style={styles.time}>OUT: {item.outTime}</Text>
      </View>
      <Text style={[styles.status, item.status === 'Present' ? styles.present : styles.absent]}>
        Status: {item.status}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {history.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.noData}>No attendance records found</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  date: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  timeContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  time: { fontSize: 14, color: '#666' },
  status: { fontSize: 14, fontWeight: 'bold' },
  present: { color: '#4CAF50' },
  absent: { color: '#FF5722' },
  noData: { fontSize: 16, color: '#999', textAlign: 'center' },
});