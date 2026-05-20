import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function DashboardScreen({ tasks }) {
  const todaysTasks = tasks.filter(t => !t.completed).slice(0, 3);
  
  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Good Evening 👋</Text>
      <Text style={styles.subText}>You have {tasks.length} active tasks.</Text>
      
      <View style={styles.focusCard}>
        <Text style={styles.focusTitle}>Today's Focus</Text>
        {todaysTasks.map(task => (
           <Text key={task.id} style={styles.taskItem}>• {task.title} — {task.time}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 50 },
  greeting: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  focusCard: { backgroundColor: '#111827', padding: 20, marginTop: 20, borderRadius: 16 },
  focusTitle: { color: '#38BDF8', fontWeight: 'bold', marginBottom: 10 },
  taskItem: { color: '#F8FAFC', marginBottom: 5 }
});