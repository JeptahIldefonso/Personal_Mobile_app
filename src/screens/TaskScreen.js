// ============================================================
//   TaskScreen.js — Zero-Friction Logging Center
//   Configures automated reminder behaviors & dynamic calendars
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
const TYPES = ['Notification','Alarm'];

const generateTimes = (period) => {
  const times = [];
  for (let m = 0; m < 60; m += 10) {
    times.push(`12:${m === 0 ? '00' : m} ${period}`);
  }
  for (let h = 1; h <= 11; h++) {
    const hour = h < 10 ? `0${h}` : `${h}`;
    for (let m = 0; m < 60; m += 10) {
      const min = m === 0 ? '00' : `${m}`;
      times.push(`${hour}:${min} ${period}`);
    }
  }
  return times;
};

const AM_TIMES = generateTimes('AM');
const PM_TIMES = generateTimes('PM');

export default function TaskScreen({ tasks, onSaveTasks, triggerUndo, onToggleComplete, theme }) {
  const [title,       setTitle]       = useState('');
  const [time,        setTime]        = useState('07:00 AM');
  const [day,         setDay]         = useState('Monday');
  const [priority,    setPriority]    = useState('Notification');
  const [dayModal,    setDayModal]    = useState(false);
  const [timeModal,   setTimeModal]   = useState(false);
  const [typeModal,   setTypeModal]   = useState(false);

  const activeBg     = theme?.bg || '#040907';
  const activeAccent = theme?.accent || '#10B981';

  const handleAdd = async () => {
    if (!title.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Label Required', 'Provide an action title to initialize execution.');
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
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = (taskItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSaveTasks(tasks.filter(t => t.id !== taskItem.id));
    triggerUndo(taskItem, 'TASK');
  };

  const Selector = ({ label, value, onPress }) => (
    <TouchableOpacity style={[s.selector, { borderColor: activeAccent + '20' }]} onPress={onPress} activeOpacity={0.75}>
      <Text style={s.selectorLabel}>{label}</Text>
      <View style={s.selectorValueRow}>
        <Text style={s.selectorValue} numberOfLines={1}>{value}</Text>
        <Text style={s.selectorChevron}>⌄</Text>
      </View>
    </TouchableOpacity>
  );

  const ListHeader = (
    <View style={s.headerWrap}>
      <Text style={s.screenTitle}>Track Momentum</Text>
      <Text style={s.screenSub}>{tasks.length} parameter chains configured</Text>

      <View style={[s.formCard, { borderColor: activeAccent + '30' }]}>
        <TextInput
          placeholder="Habit track name..."
          placeholderTextColor="#52635E"
          value={title}
          onChangeText={setTitle}
          style={[s.input, { borderColor: activeAccent + '20' }]}
          returnKeyType="done"
        />

        <View style={s.selectorRow}>
          <Selector label="Alert Rule" value={priority} onPress={() => setTypeModal(true)} />
          <Selector label="Schedule" value={day} onPress={() => setDayModal(true)}  />
        </View>

        <Selector label="Remind At" value={`⏰  ${time}`} onPress={() => setTimeModal(true)} />

        <TouchableOpacity style={s.ctaWrap} onPress={handleAdd} activeOpacity={0.85}>
          <LinearGradient
            colors={['#FFFFFF', '#A1A1AA']} 
            start={{ x: 0.0, y: 0.0 }} 
            end={{ x: 1.0, y: 0.0 }}
            style={s.cta}
          >
            <Text style={s.ctaText}>Activate Tracking</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>Active Daily Targets</Text>
        {tasks.length > 0 && (
          <View style={[s.countBadge, { backgroundColor: activeAccent + '30' }]}>
            <Text style={[s.countText, { color: '#FFFFFF' }]}>{tasks.length}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={[s.root, { backgroundColor: activeBg }]}>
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
            <Text style={s.emptyTitle}>No habits active</Text>
            <Text style={s.emptySub}>Initialize a reminder above to verify your chain</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <PickerModal visible={dayModal} title="Set Target Day" items={DAYS} onSelect={v => { setDay(v); setDayModal(false); }} onClose={() => setDayModal(false)} />
      <PickerModal visible={typeModal} title="Notification Priority" items={TYPES} onSelect={v => { setPriority(v); setTypeModal(false); }} onClose={() => setTypeModal(false)} />
      <TimePickerModal visible={timeModal} onSelect={v => { setTime(v); setTimeModal(false); }} onClose={() => setTimeModal(false)} />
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

function TimePickerModal({ visible, onSelect, onClose }) {
  const [isPM, setIsPM] = useState(false);
  const times = isPM ? PM_TIMES : AM_TIMES;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={m.overlay} activeOpacity={1} onPress={onClose}>
        <View style={m.sheet}>
          <View style={m.handle} />
          <Text style={m.sheetTitle}>Set Context Window</Text>
          
          <View style={m.tabRow}>
            <TouchableOpacity style={[m.tab, !isPM && m.activeTab]} onPress={() => setIsPM(false)} activeOpacity={0.8}>
              <Text style={[m.tabText, !isPM && m.activeTabText]}>AM</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[m.tab, isPM && m.activeTab]} onPress={() => setIsPM(true)} activeOpacity={0.8}>
              <Text style={[m.tabText, isPM && m.activeTabText]}>PM</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 240 }} showsVerticalScrollIndicator={false}>
            {times.map(item => (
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
  root: { flex: 1 }, 
  listContent: { paddingHorizontal: 16, paddingBottom: 180, flexGrow: 1 },
  headerWrap: { paddingTop: 16 },
  screenTitle: { color: '#FFFFFF', fontSize: 23, fontStyle: 'italic', fontWeight: '800', letterSpacing: -0.2 },
  screenSub: { color: '#72807B', fontSize: 12, marginTop: 1, marginBottom: 14 },
  formCard: { backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 8, borderWidth: 1, padding: 10, marginBottom: 18, gap: 6 },
  input: { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 6, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8, color: '#FFFFFF', fontSize: 14 },
  selectorRow: { flexDirection: 'row', gap: 6 },
  selector: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, justifyContent: 'center' },
  selectorLabel: { color: '#72807B', fontSize: 9, fontWeight: '500' },
  selectorValueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 1 },
  selectorValue: { color: '#E2E8F0', fontSize: 13, fontWeight: '600' },
  selectorChevron: { color: '#52635E', fontSize: 12, fontWeight: '600' },
  ctaWrap: { borderRadius: 6, overflow: 'hidden', marginTop: 2 },
  cta: { paddingVertical: 9, alignItems: 'center' }, 
  ctaText: { color: '#000000', fontSize: 13, fontWeight: '800', letterSpacing: 0.2 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  sectionTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  countBadge: { borderRadius: 999, paddingHorizontal: 6, paddingVertical: 1 },
  countText: { fontSize: 10, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon:  { fontSize: 28, color: '#52635E', marginBottom: 6 },
  emptyTitle: { color: '#E2E8F0', fontSize: 15, fontWeight: '600' },
  emptySub:   { color: '#72807B', fontSize: 12, marginTop: 2 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(4,9,7,0.85)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#09120F', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1, borderColor: '#162F26', padding: 20, paddingTop: 14 },
  handle: { width: 36, height: 4, borderRadius: 999, backgroundColor: '#162F26', alignSelf: 'center', marginBottom: 14 },
  sheetTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginBottom: 10 },
  tabRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 4, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  activeTab: { backgroundColor: 'rgba(255,255,255,0.08)' },
  tabText: { color: '#72807B', fontSize: 13, fontWeight: '600' },
  activeTabText: { color: '#FFFFFF' },
  item: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.02)' },
  itemText: { color: '#E2E8F0', fontSize: 14, fontWeight: '500' },
});