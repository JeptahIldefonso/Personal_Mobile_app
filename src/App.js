// ============================================================
//  App.js — Root Shell
//  XP progress bar header · Animated undo toast · Sleek nav
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Easing, Alert, StatusBar, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import TaskScreen     from './screens/TaskScreen';
import CalendarScreen from './screens/CalendarScreen';
import DocsScreen     from './screens/DocsScreen';
import LearningScreen from './screens/LearningScreen';
import { requestNotificationPermissions } from './services/notificationService';
import { COLORS, FONTS, RADIUS, SPACING } from './utils/theme';

// ── Nav config ────────────────────────────────────────────────
const TABS = [
  { id: 'Tasks',    icon: '▣',  label: 'Tasks'    },
  { id: 'Calendar', icon: '◫',  label: 'Calendar' },
  { id: 'Docs',     icon: '◈',  label: 'Docs'     },
  { id: 'Learn',    icon: '◉',  label: 'Learn'    },
];

// ── Level title map ───────────────────────────────────────────
const LEVEL_TITLES = {
  1: 'Syntax Novice',   2: 'Code Apprentice',
  3: 'Logic Builder',   4: 'UI Crafter',
  5: 'UI Architect',    6: 'System Designer',
  7: 'Senior Engineer', 8: 'Tech Lead',
  9: 'Staff Engineer', 10: 'Principal Dev',
};

export default function App() {
  const [currentTab, setCurrentTab] = useState('Tasks');
  const [tasks,      setTasks]      = useState([]);
  const [xp,         setXp]         = useState(0);
  const [level,      setLevel]      = useState(1);
  const [streak,     setStreak]     = useState(1);
  const [undoItem,   setUndoItem]   = useState(null);

  const toastAnim   = useRef(new Animated.Value(120)).current;
  const xpBarAnim   = useRef(new Animated.Value(0)).current;
  const toastTimer  = useRef(null);

  // Animate XP bar whenever xp changes
  useEffect(() => {
    Animated.spring(xpBarAnim, {
      toValue: xp / 100,
      useNativeDriver: false,
      tension: 60,
      friction: 8,
    }).start();
  }, [xp]);

  useEffect(() => {
    requestNotificationPermissions();
    loadState();
  }, []);

  // ── Persistence ────────────────────────────────────────────
  const loadState = async () => {
    try {
      const [t, x, l, s] = await Promise.all([
        AsyncStorage.getItem('@user_tasks'),
        AsyncStorage.getItem('@user_xp'),
        AsyncStorage.getItem('@user_level'),
        AsyncStorage.getItem('@user_streak'),
      ]);
      if (t) setTasks(JSON.parse(t));
      if (x) setXp(parseInt(x, 10));
      if (l) setLevel(parseInt(l, 10));
      if (s) setStreak(parseInt(s, 10));
    } catch (e) { /* silent fail */ }
  };

  const saveTasks = async (newTasks) => {
    setTasks(newTasks);
    await AsyncStorage.setItem('@user_tasks', JSON.stringify(newTasks));
  };

  // ── XP Engine ──────────────────────────────────────────────
  const triggerXpGain = async (amount) => {
    let newXp  = xp + amount;
    let newLvl = level;
    if (newXp >= 100) {
      newXp -= 100;
      newLvl += 1;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('🎉 Level Up!', `You are now ${LEVEL_TITLES[newLvl] || 'Elite Developer'}!`);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setXp(newXp);
    setLevel(newLvl);
    await AsyncStorage.multiSet([
      ['@user_xp',    newXp.toString()],
      ['@user_level', newLvl.toString()],
    ]);
  };

  // ── Task Complete ──────────────────────────────────────────
  const toggleTaskComplete = async (id) => {
    const updated = tasks.map(t => {
      if (t.id !== id) return t;
      const done = !t.completed;
      if (done) triggerXpGain(15);
      return { ...t, completed: done };
    });
    await saveTasks(updated);
  };

  // ── Undo Toast ────────────────────────────────────────────
  const triggerUndoToast = (item, type) => {
    setUndoItem({ item, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    Animated.spring(toastAnim, {
      toValue: 0, useNativeDriver: true, tension: 80, friction: 10
    }).start();
    toastTimer.current = setTimeout(dismissToast, 5000);
  };

  const dismissToast = () => {
    Animated.timing(toastAnim, {
      toValue: 120, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: true
    }).start(() => setUndoItem(null));
  };

  const handleUndo = async () => {
    if (!undoItem) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (undoItem.type === 'TASK') await saveTasks([...tasks, undoItem.item]);
    dismissToast();
  };

  // ── Render ────────────────────────────────────────────────
  const renderScreen = () => {
    switch (currentTab) {
      case 'Tasks':
        return <TaskScreen tasks={tasks} onSaveTasks={saveTasks}
                  triggerXp={triggerXpGain} triggerUndo={triggerUndoToast}
                  onToggleComplete={toggleTaskComplete} />;
      case 'Calendar':
        return <CalendarScreen tasks={tasks} onSaveTasks={saveTasks}
                  triggerUndo={triggerUndoToast} onToggleComplete={toggleTaskComplete} />;
      case 'Docs':
        return <DocsScreen triggerXp={triggerXpGain} triggerUndo={triggerUndoToast} />;
      case 'Learn':
        return <LearningScreen />;
      default:
        return null;
    }
  };

  const xpBarWidth = xpBarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg1} />

        {/* ── HUD Header ─────────────────────────────────── */}
        <View style={s.hud}>
          <View style={s.hudLeft}>
            <Text style={s.hudLevel}>LV.{level}</Text>
            <Text style={s.hudTitle}>{LEVEL_TITLES[level] || 'Elite Dev'}</Text>
          </View>

          {/* XP Bar */}
          <View style={s.xpContainer}>
            <View style={s.xpTrack}>
              <Animated.View style={[s.xpFill, { width: xpBarWidth }]} />
            </View>
            <Text style={s.xpLabel}>{xp} / 100 XP</Text>
          </View>

          <View style={s.streakBadge}>
            <Text style={s.streakFire}>🔥</Text>
            <Text style={s.streakNum}>{streak}</Text>
          </View>
        </View>

        {/* ── Screen ─────────────────────────────────────── */}
        <View style={s.content}>{renderScreen()}</View>

        {/* ── Undo Toast ─────────────────────────────────── */}
        {undoItem && (
          <Animated.View style={[s.toast, { transform: [{ translateY: toastAnim }] }]}>
            <View style={s.toastDot} />
            <Text style={s.toastMsg}>Item removed</Text>
            <TouchableOpacity onPress={handleUndo} style={s.undoBtn}>
              <Text style={s.undoText}>UNDO</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* ── Nav Bar ────────────────────────────────────── */}
        <View style={s.nav}>
          {TABS.map(({ id, icon, label }) => {
            const active = currentTab === id;
            return (
              <TouchableOpacity
                key={id}
                style={s.navItem}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setCurrentTab(id);
                }}
              >
                {/* Active indicator pill */}
                {active && <View style={s.navPill} />}
                <Text style={[s.navIcon, active && s.navIconActive]}>{icon}</Text>
                <Text style={[s.navLabel, active && s.navLabelActive]}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: COLORS.bg1 },

  // HUD
  hud: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm + 2,
    backgroundColor: COLORS.bg2,
    borderBottomWidth: 1, borderBottomColor: COLORS.border0,
    gap: SPACING.sm,
  },
  hudLeft:  { alignItems: 'flex-start', minWidth: 60 },
  hudLevel: { color: COLORS.cyan, fontSize: FONTS.sm, fontWeight: FONTS.black, letterSpacing: 1 },
  hudTitle: { color: COLORS.text1, fontSize: 9, fontWeight: FONTS.medium, letterSpacing: 0.5, marginTop: 1 },

  xpContainer: { flex: 1, gap: 3 },
  xpTrack: {
    height: 5, backgroundColor: COLORS.bg4,
    borderRadius: RADIUS.full, overflow: 'hidden',
  },
  xpFill: {
    height: '100%', borderRadius: RADIUS.full,
    backgroundColor: COLORS.cyan,
    // Subtle glow via shadow
    shadowColor: COLORS.cyan, shadowOpacity: 0.9,
    shadowRadius: 4, shadowOffset: { width: 0, height: 0 },
  },
  xpLabel: { color: COLORS.text2, fontSize: 9, fontWeight: FONTS.semi, letterSpacing: 0.3 },

  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: COLORS.amberDim,
    borderWidth: 1, borderColor: COLORS.amber + '50',
    paddingHorizontal: SPACING.sm, paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  streakFire: { fontSize: 11 },
  streakNum:  { color: COLORS.amber, fontSize: FONTS.sm, fontWeight: FONTS.black },

  content: { flex: 1 },

  // Undo toast
  toast: {
    position: 'absolute', bottom: 78, left: SPACING.lg, right: SPACING.lg,
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bg3, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border1,
    paddingVertical: SPACING.sm + 2, paddingHorizontal: SPACING.md,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  toastDot: {
    width: 7, height: 7, borderRadius: RADIUS.full,
    backgroundColor: COLORS.amber,
  },
  toastMsg: { flex: 1, color: COLORS.text0, fontSize: FONTS.sm, fontWeight: FONTS.medium },
  undoBtn: {
    backgroundColor: COLORS.cyan, borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
  },
  undoText: { color: COLORS.textInvert, fontSize: FONTS.xs, fontWeight: FONTS.black, letterSpacing: 0.8 },

  // Nav
  nav: {
    flexDirection: 'row', height: 62,
    backgroundColor: COLORS.bg2,
    borderTopWidth: 1, borderTopColor: COLORS.border0,
    paddingBottom: Platform.OS === 'ios' ? 8 : 0,
  },
  navItem:       { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navPill: {
    position: 'absolute', top: 0,
    width: 28, height: 2, borderRadius: RADIUS.full,
    backgroundColor: COLORS.cyan,
    shadowColor: COLORS.cyan, shadowOpacity: 1,
    shadowRadius: 6, shadowOffset: { width: 0, height: 0 },
  },
  navIcon:       { fontSize: 17, color: COLORS.text2 },
  navIconActive: { color: COLORS.cyan },
  navLabel:      { fontSize: FONTS.xs, fontWeight: FONTS.semi, color: COLORS.text2, letterSpacing: 0.3 },
  navLabelActive:{ color: COLORS.cyan, fontWeight: FONTS.black },
});