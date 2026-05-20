// ============================================================
//   TaskScreen.js — Compressed, Ultra-Slim Gray/White Layout
//   Low-profile touch targets · Sleek Italic Headers · Minimal Space
// ============================================================
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert, Modal, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import TaskCard from '../components/TaskCard';
import { scheduleTaskNotification } from '../services/notificationService';

const DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const TIMES = [
  '06:00 AM','07:00 AM','08:00 AM','09:00 AM','10:00 AM','11:00 AM',
  '12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM',
  '06:00 PM','07:00 PM','08:00 PM','09:00 PM','10:00 PM','11:00 PM',
];
const TYPES = ['Notification','Alarm'];

export default function TaskScreen({ tasks, onSaveTasks, triggerXp, triggerUndo, onToggleComplete }) {
  const [title,       setTitle]       = useState('');
  const [time,        setTime]        = useState('07:00 AM');
  const [day,         setDay]         = useState('Monday');
  const [priority,    setPriority]    = useState('Notification');
  const [dayModal,    setDayModal]    = useState(false);
  const [timeModal,   setTimeModal]   = useState(false);
  const [typeModal,   setTypeModal]   = useState(false);

  const handleAdd = async () => {
    if (!title.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Missing name', 'Please enter a task name first.');
      return;
    }
    const task = {
      id: Date.now().toString(),
      title: title.trim(), time, day, priority,
      completed: false, completedAt: null,
    };
    await onSaveTasks([...tasks, task]);
    await scheduleTaskNotification(task);
    setTitle('');
    triggerXp(15);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = (taskItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSaveTasks(tasks.filter(t => t.id !== taskItem.id));
    triggerUndo(taskItem, 'TASK');
  };

  // ── Ultra-Slim Selector Component ───────────────────────────
  const Selector = ({ label, value, onPress }) => (
    <TouchableOpacity style={s.selector} onPress={onPress} activeOpacity={0.75}>
      <Text style={s.selectorLabel}>{label}</Text>
      <View style={s.selectorValueRow}>
        <Text style={s.selectorValue} numberOfLines={1}>{value}</Text>
        <Text style={s.selectorChevron}>⌄</Text>
      </View>
    </TouchableOpacity>
  );

  const ListHeader = (
    <View style={s.headerWrap}>
      {/* Title block compressed with clear Italic Styling */}
      <Text style={s.screenTitle}>My Tasks</Text>
      <Text style={s.screenSub}>{tasks.length} active record{tasks.length !== 1 ? 's' : ''}</Text>

      {/* Super Compressed Form Container */}
      <View style={s.formCard}>
        <TextInput
          placeholder="Task name"
          placeholderTextColor="#52635E"
          value={title}
          onChangeText={setTitle}
          style={s.input}
          returnKeyType="done"
        />

        {/* Multi-Selector Horizontal Row */}
        <View style={s.selectorRow}>
          <Selector label="Type" value={priority} onPress={() => setTypeModal(true)} />
          <Selector label="Day" value={day} onPress={() => setDayModal(true)}  />
        </View>

        {/* Time Selector */}
        <Selector label="Alert time" value={`⏰  ${time}`} onPress={() => setTimeModal(true)} />

        {/* Minimal Formal Call-To-Action Button */}
        <TouchableOpacity style={s.ctaWrap} onPress={handleAdd} activeOpacity={0.85}>
          <LinearGradient
            colors={['#FFFFFF', '#A1A1AA']} // Premium Stark White to Clean Silver-Gray
            start={{ x: 0.0, y: 0.0 }} 
            end={{ x: 1.0, y: 0.0 }}
            style={s.cta}
          >
            <Text style={s.ctaText}>Save Task</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Active Section Divider */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>Active Reminders</Text>
        {tasks.length > 0 && (
          <View style={s.countBadge}>
            <Text style={s.countText}>{tasks.length}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={s.root}>
      <FlatList
        data={tasks}
        keyExtractor={item => item.id}
        contentContainerStyle={s.listContent}
        ListHeaderComponent={ListHeader}
        renderItem={({ item }) => (
          <TaskCard item={item} onToggle={onToggleComplete} onDelete={handleDelete} />
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyIcon}>◎</Text>
            <Text style={s.emptyTitle}>No tasks yet</Text>
            <Text style={s.emptySub}>Add a reminder to populate your log</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <PickerModal visible={dayModal} title="Select Day" items={DAYS} onSelect={v => { setDay(v); setDayModal(false); }} onClose={() => setDayModal(false)} />
      <PickerModal visible={timeModal} title="Select Time" items={TIMES} onSelect={v => { setTime(v); setTimeModal(false); }} onClose={() => setTimeModal(false)} />
      <PickerModal visible={typeModal} title="Reminder Type" items={TYPES} onSelect={v => { setPriority(v); setTypeModal(false); }} onClose={() => setTypeModal(false)} />
    </View>
  );
}

function PickerModal({ visible, title, items, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={m.overlay} activeOpacity={1} onPress={onClose}>
        <View style={m.sheet}>
          <View style={m.handle} />
          <Text style={m.sheetTitle}>{title}</Text>
          <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
            {items.map(item => (
              <TouchableOpacity key={item} style={m.item} onPress={() => onSelect(item)} activeOpacity={0.7}>
                <Text style={m.itemText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040907' }, 
  listContent: { paddingHorizontal: 16, paddingBottom: 180 },
  headerWrap: { paddingTop: 16 },

  // Sleek Italicized Main Header Typography
  screenTitle: { 
    color: '#FFFFFF', 
    fontSize: 23, 
    fontStyle: 'italic', // Clean native italicizing layout
    fontWeight: '800', 
    letterSpacing: -0.2,
  },
  screenSub: { color: '#72807B', fontSize: 12, marginTop: 1, marginBottom: 14 },

  // Ultra-Compressed Card Form Framework
  formCard: {
    backgroundColor: '#09120F', 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#162F26',
    padding: 10, // Squeezed padding in for ultra compactness
    marginBottom: 18,
    gap: 6, // Tiny vertical steps
  },

  // Low-Profile Slim Inputs
  input: {
    backgroundColor: '#0F1E19', 
    borderRadius: 6,
    borderWidth: 1, 
    borderColor: '#162F26',
    paddingHorizontal: 10, 
    paddingVertical: 8, // Very low vertical space consumption
    color: '#FFFFFF', 
    fontSize: 14,
  },

  // Tight Selectors
  selectorRow: { flexDirection: 'row', gap: 6 },
  selector: {
    flex: 1, 
    backgroundColor: '#0F1E19',
    borderWidth: 1, 
    borderColor: '#162F26',
    borderRadius: 6, 
    paddingHorizontal: 10, 
    paddingVertical: 5, // Compact vertical span
    justifyContent: 'center',
  },
  selectorLabel: { 
    color: '#72807B', 
    fontSize: 9, 
    fontWeight: '500',
  },
  selectorValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 1,
  },
  selectorValue: { color: '#E2E8F0', fontSize: 13, fontWeight: '600' },
  selectorChevron: { color: '#52635E', fontSize: 12, fontWeight: '600' },

  // Low-Profile Clean White/Gray CTA
  ctaWrap: { borderRadius: 6, overflow: 'hidden', marginTop: 2 },
  cta: { paddingVertical: 9, alignItems: 'center' }, 
  ctaText: { 
    color: '#000000', // Crisp dark contrast on silver-white face
    fontSize: 13, 
    fontWeight: '800', 
    letterSpacing: 0.2,
  },

  // Section Dividers
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  sectionTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  countBadge: {
    backgroundColor: '#27272A', 
    borderRadius: 999,
    paddingHorizontal: 6, 
    paddingVertical: 1,
  },
  countText: { color: '#D4D4D8', fontSize: 10, fontWeight: '700' },

  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon:  { fontSize: 28, color: '#52635E', marginBottom: 6 },
  emptyTitle: { color: '#E2E8F0', fontSize: 15, fontWeight: '600' },
  emptySub:   { color: '#72807B', fontSize: 12, marginTop: 2 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(4,9,7,0.85)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#09120F', borderTopLeftRadius: 16, borderTopRightRadius: 16,
    borderWidth: 1, borderColor: '#162F26', padding: 20, paddingTop: 14,
  },
  handle: { width: 36, height: 4, borderRadius: 999, backgroundColor: '#162F26', alignSelf: 'center', marginBottom: 14 },
  sheetTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginBottom: 10 },
  item: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#0F1E19' },
  itemText: { color: '#E2E8F0', fontSize: 14, fontWeight: '500' },
});