// ============================================================
//  App.js — Pure Momentum Streak Tracker Engine
//  Friction-free logging · Active Burnout Defenses · Custom Presets
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Easing, StatusBar, Alert, ImageBackground
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import TaskScreen     from './screens/TaskScreen';
import CalendarScreen from './screens/CalendarScreen';
import DocsScreen     from './screens/DocsScreen';
import LearningScreen from './screens/LearningScreen';
import SettingsScreen from './screens/SettingsScreen';
import { requestNotificationPermissions } from './services/notificationService';
import { COLORS, FONTS, RADIUS, SPACING } from './utils/theme';

const TABS = [
  { id: 'Tasks',    icon: '▣',  label: 'Tasks'    },
  { id: 'Calendar', icon: '◫',  label: 'Calendar' },
  { id: 'Docs',     icon: '◈',  label: 'Docs'     },
  { id: 'Learn',    icon: '◉',  label: 'Learn'    },
  { id: 'Settings', icon: '⚙',  label: 'Settings' },
];

export default function App() {
  const [currentTab, setCurrentTab] = useState('Tasks');
  const [tasks,      setTasks]      = useState([]);
  const [streak,     setStreak]     = useState(1);
  const [freezes,    setFreezes]    = useState(3); // Structural backup to protect psychological momentum
  const [undoItem,   setUndoItem]   = useState(null);
  const [bgImage,    setBgImage]    = useState(null);
  
  const [accentColor, setAccentColor] = useState('#10B981'); // Focused Emerald
  const [bgColor,     setBgColor]     = useState('#040907');

  const toastAnim   = useRef(new Animated.Value(120)).current;
  const toastTimer  = useRef(null);

  const isLightTheme = bgColor === '#dfd3d3' || bgColor === '#F0F2F5' || bgColor === '#F9F9F9';

  useEffect(() => {
    requestNotificationPermissions();
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const [t, s, f, img, theme, bg] = await Promise.all([
        AsyncStorage.getItem('@user_tasks'),
        AsyncStorage.getItem('@user_streak'),
        AsyncStorage.getItem('@user_freezes'),
        AsyncStorage.getItem('@user_bg_image'),
        AsyncStorage.getItem('@user_accent_color'),
        AsyncStorage.getItem('@user_bg_color'),
      ]);
      if (t) setTasks(JSON.parse(t));
      if (s) setStreak(parseInt(s, 10));
      if (f) setFreezes(parseInt(f, 10));
      if (img) setBgImage(img);
      if (theme) setAccentColor(theme);
      if (bg) setBgColor(bg);
    } catch (e) {
      console.error('Error loading core momentum parameters:', e);
    }
  };

  const saveTasks = async (newTasks) => {
    setTasks(newTasks);
    await AsyncStorage.setItem('@user_tasks', JSON.stringify(newTasks));
  };

  // Burnout Mitigation Mechanic: Use structural buffer to keep momentum chain alive
  const handleUseFreeze = async () => {
    if (freezes <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('No Freezes Available', 'Complete more task sequences to replenish your structural shields.');
      return;
    }
    
    const nextFreezes = freezes - 1;
    setFreezes(nextFreezes);
    await AsyncStorage.setItem('@user_freezes', nextFreezes.toString());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Streak Frozen ❄️', 'Grace period applied. Your momentum chain is secure for today.');
  };

  // One-Tap Completion Engine: Calculates contextual success immediately on selection
  const toggleTaskComplete = async (id) => {
    const updated = tasks.map(t => {
      if (t.id !== id) return t;
      const willBeCompleted = !t.completed;
      
      if (willBeCompleted) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      return { ...t, completed: willBeCompleted };
    });
    
    await saveTasks(updated);
  };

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

  const handleThemeChange = async (themeData) => {
    if (themeData.type === 'color' && themeData.theme) {
      setAccentColor(themeData.theme.accent);
      setBgColor(themeData.theme.bg);
      await AsyncStorage.multiSet([
        ['@user_accent_color', themeData.theme.accent],
        ['@user_bg_color', themeData.theme.bg]
      ]);
    } else if (themeData.type === 'image') {
      setBgImage(themeData.image);
    }
  };

  const renderScreen = () => {
    const currentTheme = { bg: 'transparent', accent: accentColor, isLight: isLightTheme };

    switch (currentTab) {
      case 'Tasks':
        return <TaskScreen tasks={tasks} onSaveTasks={saveTasks}
                  triggerUndo={triggerUndoToast} onToggleComplete={toggleTaskComplete} theme={currentTheme} />;
      case 'Calendar':
        return <CalendarScreen tasks={tasks} onSaveTasks={saveTasks}
                  triggerUndo={triggerUndoToast} onToggleComplete={toggleTaskComplete} theme={currentTheme} />;
      case 'Docs':
        return <DocsScreen triggerUndo={triggerUndoToast} theme={currentTheme} />;
      case 'Learn':
        return <LearningScreen theme={currentTheme} />;
      case 'Settings':
        return <SettingsScreen onThemeChange={handleThemeChange} theme={{ bg: bgColor, accent: accentColor }} />;
      default:
        return null;
    }
  };

  const renderHUD = () => {
    return (
      <View style={[s.hud, isLightTheme && s.hudLight]}>
        <View style={s.hudLeft}>
          <Text style={[s.hudTitle, isLightTheme && s.textLightMode]}>STREAK CONTROL</Text>
        </View>

        <View style={s.defenseContainer}>
          <TouchableOpacity 
            style={[s.freezeButton, { borderColor: accentColor + '40' }]} 
            onPress={handleUseFreeze}
            activeOpacity={0.7}
          >
            <Text style={s.freezeText}>❄️ {freezes} Freezes</Text>
          </TouchableOpacity>

          <View style={[s.streakBadge, { borderColor: accentColor + '30' }, isLightTheme && s.streakBadgeLight]}>
            <Text style={[s.streakLabel, isLightTheme && s.textLightMode]}>🔥 CHAIN</Text>
            <Text style={[s.streakNum, { color: accentColor }]}>{streak} Days</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <View style={[s.root, { backgroundColor: bgColor }]}>
        <StatusBar barStyle={isLightTheme ? "dark-content" : "light-content"} backgroundColor={bgColor} />

        {bgImage && (
          <ImageBackground source={{ uri: bgImage }} style={StyleSheet.absoluteFillObject} resizeMode="cover">
            <View style={[s.bgOverlay, { backgroundColor: isLightTheme ? 'rgba(255,255,255,0.45)' : 'rgba(4,9,7,0.65)' }]} />
          </ImageBackground>
        )}

        <SafeAreaView style={s.layoutContainer} edges={['top', 'left', 'right']}>
          {renderHUD()}
          <View style={s.content}>{renderScreen()}</View>
        </SafeAreaView>

        {undoItem && (
          <Animated.View style={[s.toast, { transform: [{ translateY: toastAnim }] }]}>
            <View style={s.toastDot} />
            <Text style={s.toastMsg}>Item removed</Text>
            <TouchableOpacity onPress={handleUndo} style={[s.undoBtn, { backgroundColor: accentColor }]}>
              <Text style={s.undoText}>UNDO</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        <SafeAreaView edges={['bottom']} style={[s.navOuter, isLightTheme && s.navOuterLight]}>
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
                  {active && <View style={[s.navPill, { backgroundColor: accentColor }]} />}
                  <Text style={[s.navIcon, active ? { color: accentColor } : (isLightTheme && s.navIconLight)]}>{icon}</Text>
                  <Text style={[s.navLabel, active ? { color: accentColor } : (isLightTheme && s.navLabelLight)]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  layoutContainer: { flex: 1, zIndex: 5 },
  bgOverlay: { ...StyleSheet.absoluteFillObject },
  hud: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)', zIndex: 10,
  },
  hudLight: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.08)'
  },
  hudLeft:  { flex: 1 }, 
  hudTitle: { color: COLORS.text1, fontSize: 13, fontWeight: '900', letterSpacing: 0.8 },
  textLightMode: { color: '#1F2937' },
  defenseContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  freezeButton: { backgroundColor: 'rgba(56,189,248,0.1)', borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.md },
  freezeText: { color: '#38BDF8', fontSize: 11, fontWeight: '700' },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.2)', borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full },
  streakBadgeLight: { backgroundColor: 'rgba(0,0,0,0.04)', borderColor: 'rgba(0,0,0,0.08)' },
  streakLabel: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.4 },
  streakNum:  { fontSize: FONTS.base, fontWeight: FONTS.black },
  content: { flex: 1, zIndex: 5 },
  toast: {
    position: 'absolute', bottom: 78, left: SPACING.lg, right: SPACING.lg,
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: '#1E1F29', borderRadius: RADIUS.lg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: SPACING.sm + 2, paddingHorizontal: SPACING.md,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 10, zIndex: 20,
  },
  toastDot: { width: 7, height: 7, borderRadius: RADIUS.full, backgroundColor: '#FB923C' },
  toastMsg: { flex: 1, color: '#FFFFFF', fontSize: FONTS.sm, fontWeight: FONTS.medium },
  undoBtn: { borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  undoText: { color: '#FFFFFF', fontSize: FONTS.xs, fontWeight: FONTS.black, letterSpacing: 0.8 },
  navOuter: { backgroundColor: '#0A0F1D', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', zIndex: 25 },
  navOuterLight: { backgroundColor: '#FAFAFA', borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.06)' },
  nav: { flexDirection: 'row', height: 60, alignItems: 'center' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: '100%' },
  navPill: { position: 'absolute', top: 0, width: 28, height: 2, borderRadius: RADIUS.full },
  navIcon:  { fontSize: 17, color: '#6B7280' },
  navIconLight: { color: '#9CA3AF' },
  navLabel: { fontSize: FONTS.xs, fontWeight: FONTS.semi, color: '#6B7280', letterSpacing: 0.3 },
  navLabelLight: { color: '#9CA3AF' }
});