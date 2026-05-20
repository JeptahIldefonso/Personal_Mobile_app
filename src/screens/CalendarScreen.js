// ============================================================
//  CalendarScreen.js — Weekly agenda view
//  Day strip with dot indicators · Compact day cards
// ============================================================
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import TaskCard from '../components/TaskCard';
import { COLORS, FONTS, RADIUS, SPACING } from '../utils/theme';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const SHORT = ['SUN','MON','TUE','WED','THU','FRI','SAT'];

export default function CalendarScreen({ tasks, onSaveTasks, triggerUndo, onToggleComplete }) {
  const today  = DAYS[new Date().getDay()];
  const [active, setActive] = useState(today);

  const displayed = tasks.filter(t => t.day === active);
  const done      = displayed.filter(t => t.completed).length;
  const total     = displayed.length;

  const handleDelete = (taskItem) => {
    onSaveTasks(tasks.filter(t => t.id !== taskItem.id));
    triggerUndo(taskItem, 'TASK');
  };

  const ListHeader = (
    <View style={s.headerWrap}>
      {/* Title */}
      <Text style={s.screenTitle}>Calendar</Text>
      <Text style={s.screenSub}>Weekly schedule overview</Text>

      {/* Day strip */}
      <View style={s.dayStrip}>
        {DAYS.map((day, i) => {
          const isActive  = day === active;
          const isToday   = day === today;
          const hasTasks  = tasks.some(t => t.day === day);

          return (
            <TouchableOpacity
              key={day}
              style={[s.dayCell, isActive && s.dayCellActive, isToday && !isActive && s.dayCellToday]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActive(day);
              }}
              activeOpacity={0.7}
            >
              <Text style={[s.dayShort, isActive && s.dayShortActive]}>
                {SHORT[i]}
              </Text>
              {/* Task dot */}
              <View style={[
                s.dayDot,
                hasTasks && !isActive && { backgroundColor: COLORS.cyan },
                hasTasks && isActive  && { backgroundColor: COLORS.textInvert },
                !hasTasks             && { backgroundColor: 'transparent' },
              ]} />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Agenda header */}
      <View style={s.agendaRow}>
        <Text style={s.agendaDay}>{active}</Text>
        {total > 0 && (
          <View style={s.progressRow}>
            <Text style={s.progressText}>{done}/{total} done</Text>
            {/* Mini progress bar */}
            <View style={s.miniTrack}>
              <View style={[s.miniFill, { width: `${(done / total) * 100}%` }]} />
            </View>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={s.root}>
      <FlatList
        data={displayed}
        keyExtractor={item => item.id}
        contentContainerStyle={s.listContent}
        ListHeaderComponent={ListHeader}
        renderItem={({ item }) => (
          <TaskCard item={item} onToggle={onToggleComplete} onDelete={handleDelete} />
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyIcon}>◫</Text>
            <Text style={s.emptyTitle}>Free day</Text>
            <Text style={s.emptySub}>No tasks scheduled for {active}</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg1 },
  listContent: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  headerWrap: { paddingTop: SPACING.xl },

  screenTitle: { color: COLORS.text0, fontSize: FONTS.xl, fontWeight: FONTS.black, letterSpacing: -0.5 },
  screenSub:   { color: COLORS.text2, fontSize: FONTS.sm, marginTop: 2, marginBottom: SPACING.lg },

  // Day strip
  dayStrip: {
    flexDirection: 'row', gap: SPACING.xs,
    backgroundColor: COLORS.bg2, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border0,
    padding: SPACING.xs + 2, marginBottom: SPACING.xl,
  },
  dayCell: {
    flex: 1, alignItems: 'center', paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md, gap: 5,
  },
  dayCellActive: { backgroundColor: COLORS.cyan },
  dayCellToday: {
    borderWidth: 1, borderColor: COLORS.cyan + '60',
    backgroundColor: COLORS.cyanGlow,
  },
  dayShort: { color: COLORS.text2, fontSize: 9, fontWeight: FONTS.black, letterSpacing: 0.5 },
  dayShortActive: { color: COLORS.textInvert },
  dayDot: { width: 5, height: 5, borderRadius: RADIUS.full },

  // Agenda header
  agendaRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.md,
  },
  agendaDay: { color: COLORS.text0, fontSize: FONTS.md, fontWeight: FONTS.bold },
  progressRow: { alignItems: 'flex-end', gap: 4 },
  progressText: { color: COLORS.text1, fontSize: FONTS.xs },
  miniTrack: {
    width: 60, height: 3, backgroundColor: COLORS.bg4,
    borderRadius: RADIUS.full, overflow: 'hidden',
  },
  miniFill: {
    height: '100%', backgroundColor: COLORS.emerald,
    borderRadius: RADIUS.full,
  },

  // Empty
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl * 1.5 },
  emptyIcon:  { fontSize: 36, color: COLORS.text2, marginBottom: SPACING.sm },
  emptyTitle: { color: COLORS.text1, fontSize: FONTS.md, fontWeight: FONTS.semi },
  emptySub:   { color: COLORS.text2, fontSize: FONTS.sm, marginTop: 4 },
});