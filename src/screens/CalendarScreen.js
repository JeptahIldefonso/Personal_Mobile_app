// ============================================================
//  CalendarScreen.js — Complete Week Agenda View Panel
//  Dynamic headers, strip cells, progress markers & listings
// ============================================================
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import TaskCard from '../components/TaskCard';
import { FONTS, RADIUS, SPACING } from '../utils/theme';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const SHORT = ['SUN','MON','TUE','WED','THU','FRI','SAT'];

export default function CalendarScreen({ tasks, onSaveTasks, triggerUndo, onToggleComplete, theme }) {
  const today  = DAYS[new Date().getDay()];
  const [active, setActive] = useState(today);

  const isLight      = theme?.isLight;
  const activeAccent = theme?.accent || '#00E5FF';
  const activeBg     = theme?.bg || '#030712';

  const displayed = tasks.filter(t => t.day === active);
  const done      = displayed.filter(t => t.completed).length;
  const total     = displayed.length;
  const percent   = total > 0 ? (done / total) * 100 : 0;

  const handleDelete = (taskItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSaveTasks(tasks.filter(t => t.id !== taskItem.id));
    triggerUndo(taskItem, 'TASK');
  };

  const ListHeader = (
    <View style={s.headerWrap}>
      <Text style={[s.screenTitle, isLight && { color: '#1F2937' }]}>Calendar</Text>
      <Text style={[s.screenSub, isLight && { color: '#4B5563' }]}>Weekly schedule overview</Text>

      {/* 7-Day Matrix Strip Selector */}
      <View style={[s.dayStrip, { backgroundColor: isLight ? '#F3F4F6' : '#09120F', borderColor: isLight ? '#E5E7EB' : '#0F1E19' }]}>
        {DAYS.map((day, idx) => {
          const isSelected = active === day;
          const hasTasks   = tasks.some(t => t.day === day);
          
          return (
            <TouchableOpacity
              key={day}
              style={[
                s.dayCell,
                isSelected && { backgroundColor: activeAccent },
                !isSelected && day === today && [s.dayCellToday, { borderColor: activeAccent + '60', backgroundColor: activeAccent + '10' }]
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActive(day);
              }}
              activeOpacity={0.8}
            >
              <Text style={[
                s.dayShort, 
                isSelected && { color: '#FFFFFF' },
                !isSelected && isLight && { color: '#4B5563' }
              ]}>
                {SHORT[idx]}
              </Text>
              
              {hasTasks && (
                <View style={[
                  s.dayDot, 
                  { backgroundColor: isSelected ? '#FFFFFF' : activeAccent }
                ]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Active Day Meta Summary Information Header */}
      <View style={s.agendaRow}>
        <Text style={[s.agendaDay, isLight && { color: '#1F2937' }]}>{active}</Text>
        <View style={s.progressRow}>
          <Text style={[s.progressText, isLight && { color: '#4B5563' }]}>{done}/{total} Complete</Text>
          <View style={[s.miniTrack, { backgroundColor: isLight ? '#E5E7EB' : '#142B23' }]}>
            <View style={[s.miniFill, { width: `${percent}%`, backgroundColor: activeAccent }]} />
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[s.root, { backgroundColor: activeBg }]}>
      <FlatList
        data={displayed}
        keyExtractor={item => item.id}
        contentContainerStyle={s.listContent}
        ListHeaderComponent={ListHeader}
        renderItem={({ item }) => (
          <TaskCard item={item} onToggle={onToggleComplete} onDelete={handleDelete} theme={theme} />
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={[s.emptyIcon, isLight && { color: '#9CA3AF' }]}>◫</Text>
            <Text style={[s.emptyTitle, isLight && { color: '#1F2937' }]}>Clear agenda</Text>
            <Text style={[s.emptySub, isLight && { color: '#4B5563' }]}>No entries scheduled for this target day</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 120 },
  headerWrap: { paddingTop: 16 },
  screenTitle: { color: '#FFFFFF', fontSize: 23, fontStyle: 'italic', fontWeight: '800', letterSpacing: -0.2 },
  screenSub: { color: '#72807B', fontSize: 12, marginTop: 1, marginBottom: 16 },
  dayStrip: { flexDirection: 'row', borderRadius: RADIUS.md, borderWidth: 1, padding: 6, marginBottom: 24 },
  dayCell: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: RADIUS.md, gap: 4 },
  dayCellToday: { borderWidth: 1 },
  dayShort: { color: '#72807B', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  dayDot: { width: 4, height: 4, borderRadius: 2 },
  agendaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  agendaDay: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  progressRow: { alignItems: 'flex-end', gap: 4 },
  progressText: { color: '#E2E8F0', fontSize: 11, fontWeight: '600' },
  miniTrack: { width: 70, height: 4, borderRadius: RADIUS.full, overflow: 'hidden' },
  miniFill: { height: '100%', borderRadius: RADIUS.full },
  empty: { alignItems: 'center', paddingVertical: 50 },
  emptyIcon: { fontSize: 26, color: '#52635E', marginBottom: 6 },
  emptyTitle: { color: '#E2E8F0', fontSize: 14, fontWeight: '600' },
  emptySub: { color: '#72807B', fontSize: 12, marginTop: 2, textAlign: 'center' }
});