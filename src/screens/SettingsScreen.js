// ============================================================
//  SettingsScreen.js — Expanded Workspace Configuration
//  Categorized Settings · 48px Touch Targets · Cache Purges
// ============================================================
import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Image, Alert, ActivityIndicator, Switch, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { RADIUS, SPACING, FONTS } from '../utils/theme';

const APP_VERSION = "v1.4.2-build";

const COLOR_PRESETS = [
  { id: 'midnight',      name: 'Midnight Black',   bg: '#0A0A0A', accent: '#FFFFFF' },
  { id: 'apple_dark',    name: 'Apple Dark',       bg: '#000000', accent: '#0A84FF' },
  { id: 'github_dark',   name: 'GitHub Dark',      bg: '#0D1117', accent: '#58A6FF' },
  { id: 'slate_pro',     name: 'Slate Professional', bg: '#0F172A', accent: '#38BDF8' },
  { id: 'spotify_dark',  name: 'Spotify Dark',     bg: '#121212', accent: '#1DB954' },
  { id: 'discord',       name: 'Discord Modern',   bg: '#1E1F22', accent: '#5865F2' },
  { id: 'clean_white',   name: 'Clean White',      bg: '#DFD3D3', accent: '#2563EB' },
];

export default function SettingsScreen({ onThemeChange, theme }) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Notification States
  const [taskAlerts, setTaskAlerts] = useState(true);
  const [criticalAlarms, setCriticalAlarms] = useState(true);

  const activeBg = theme?.bg || '#030712';
  const activeAccent = theme?.accent || '#6366F1';
  const isLightTheme = activeBg === '#DFD3D3' || theme?.isLight;

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    try {
      const savedImg = await AsyncStorage.getItem('@user_bg_image');
      if (savedImg) setImage(savedImg);

      const savedTaskAlerts = await AsyncStorage.getItem('@setting_task_alerts');
      if (savedTaskAlerts !== null) setTaskAlerts(JSON.parse(savedTaskAlerts));

      const savedCritAlarms = await AsyncStorage.getItem('@setting_crit_alarms');
      if (savedCritAlarms !== null) setCriticalAlarms(JSON.parse(savedCritAlarms));
    } catch (e) {
      console.log("Failed to parse configurations", e);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Storage permissions are required to apply a wallpaper.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
    });

    if (!result.canceled && result.assets && result.assets[0].uri) {
      setLoading(true);
      const uri = result.assets[0].uri;
      setImage(uri);
      await AsyncStorage.setItem('@user_bg_image', uri);
      onThemeChange({ type: 'image', image: uri });
      setLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const removeBgImage = async () => {
    setImage(null);
    await AsyncStorage.removeItem('@user_bg_image');
    onThemeChange({ type: 'image', image: null });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleSelectPreset = (preset) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onThemeChange({
      type: 'color',
      theme: {
        accent: preset.accent,
        bg: preset.bg,
        isLight: preset.id === 'clean_white'
      }
    });
  };

  const toggleSwitch = async (type, val) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (type === 'tasks') {
      setTaskAlerts(val);
      await AsyncStorage.setItem('@setting_task_alerts', JSON.stringify(val));
    } else {
      setCriticalAlarms(val);
      await AsyncStorage.setItem('@setting_crit_alarms', JSON.stringify(val));
    }
  };

  const handleWipeDatabase = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "Wipe System Cache?",
      "This action clears your local timeline documents, pending system checklists, and resets all configurations back to production defaults. This cannot be undone.",
      [
        { text: "Abort Connection", style: "cancel" },
        { 
          text: "Confirm Purge", 
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            setImage(null);
            Alert.alert("System Cleared", "Restart the application to rebuild data arrays.");
          }
        }
      ]
    );
  };

  // Helper theme card builders
  const rowBg = isLightTheme ? '#E5E7EB' : '#111A16';
  const itemTextColor = isLightTheme ? '#1F2937' : '#E5E7EB';
  const descTextColor = isLightTheme ? '#6B7280' : '#4B5C56';

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <Text style={[s.screenTitle, isLightTheme && s.textLight]}>Settings</Text>
      <Text style={[s.screenSub, isLightTheme && s.textSubLight]}>Personalize workspace theme configuration</Text>

      {/* CATEGORY 1: APPEARANCE ARCHITECTURE */}
      <Text style={[s.sectionTitle, { color: activeAccent }]}>1. Appearance & Theme</Text>
      <Text style={[s.categoryDescription, { color: descTextColor }]}>Customize core system layout presets and color identities.</Text>
      
      <View style={s.presetList}>
        {COLOR_PRESETS.map((preset) => {
          const isSelected = theme?.bg === preset.bg;
          const isItemLight = preset.id === 'clean_white';
          
          return (
            <TouchableOpacity
              key={preset.id}
              style={[
                s.presetRow,
                { 
                  backgroundColor: preset.bg, 
                  borderColor: isSelected ? preset.accent : 'rgba(120,120,120,0.12)'
                }
              ]}
              onPress={() => handleSelectPreset(preset)}
              activeOpacity={0.85}
            >
              <Text style={[s.presetName, { color: isItemLight ? '#0F172A' : '#F1F5F9' }]}>
                {preset.name}
              </Text>
              
              <View style={s.rowRight}>
                <View style={[s.colorIndicator, { backgroundColor: preset.accent }]} />
                {isSelected && (
                  <View style={[s.checkCircle, { backgroundColor: preset.accent }]}>
                    <Text style={s.checkMark}>✓</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* WALLPAPER SUBSECTION */}
      {loading ? (
        <ActivityIndicator size="small" color={activeAccent} style={{ marginVertical: SPACING.md }} />
      ) : image ? (
        <View style={s.previewContainer}>
          <Image source={{ uri: image }} style={s.previewImage} />
          <TouchableOpacity style={s.removeBtn} onPress={removeBgImage}>
            <Text style={s.removeBtnText}>Remove Custom Wallpaper</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={[s.uploadBtn, { minHeight: 48, borderColor: activeAccent + '40', backgroundColor: isLightTheme ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.02)' }]} 
          onPress={pickImage}
        >
          <Text style={[s.uploadText, isLightTheme && s.textLight]}>Choose Custom Wallpaper</Text>
        </TouchableOpacity>
      )}
      <Text style={[s.uploadHint, { color: descTextColor }]}>Applies an image backdrop layer behind your system cards</Text>


      {/* CATEGORY 2: GRANULAR NOTIFICATIONS */}
      <Text style={[s.sectionTitle, { color: activeAccent, marginTop: 24 }]}>2. Notifications & Alerts</Text>
      <Text style={[s.categoryDescription, { color: descTextColor }]}>Configure baseline background triggers for your active agendas.</Text>
      
      <View style={[s.settingBlock, { backgroundColor: rowBg }]}>
        <View style={s.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.rowLabel, { color: itemTextColor }]}>Task Reminders</Text>
            <Text style={[s.rowSubtext, { color: descTextColor }]}>Pushes standard checklist alerts before slots fall overdue.</Text>
          </View>
          <Switch 
            value={taskAlerts} 
            onValueChange={(v) => toggleSwitch('tasks', v)} 
            trackColor={{ true: activeAccent, false: '#444' }}
            thumbColor={Platform.OS === 'ios' ? undefined : '#FFF'}
          />
        </View>

        <View style={[s.divider, { backgroundColor: isLightTheme ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)' }]} />

        <View style={s.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.rowLabel, { color: itemTextColor }]}>Critical Alarms</Text>
            <Text style={[s.rowSubtext, { color: descTextColor }]}>Enforces looping continuous system sounds on high-priority blocks.</Text>
          </View>
          <Switch 
            value={criticalAlarms} 
            onValueChange={(v) => toggleSwitch('alarms', v)} 
            trackColor={{ true: activeAccent, false: '#444' }}
            thumbColor={Platform.OS === 'ios' ? undefined : '#FFF'}
          />
        </View>
      </View>


      {/* CATEGORY 3: PRIVACY & SYSTEM MAINTENANCE */}
      <Text style={[s.sectionTitle, { color: activeAccent, marginTop: 24 }]}>3. Privacy & Data Layer</Text>
      <Text style={[s.categoryDescription, { color: descTextColor }]}>Maintain local persistent environment storage tables safely.</Text>
      
      <TouchableOpacity 
        style={[s.dangerActionRow, { minHeight: 48, backgroundColor: 'rgba(239, 68, 68, 0.06)' }]} 
        onPress={handleWipeDatabase}
        activeOpacity={0.8}
      >
        <View>
          <Text style={s.dangerTitle}>Clear System Records</Text>
          <Text style={[s.dangerSubtext, { color: descTextColor }]}>Wipe all local Async DB keys, items and assets immediately.</Text>
        </View>
        <Text style={{ color: '#EF4444', fontSize: 16 }}>➔</Text>
      </TouchableOpacity>


      {/* CATEGORY 4: HELP & DIAGNOSTICS */}
      <Text style={[s.sectionTitle, { color: activeAccent, marginTop: 24 }]}>4. Help & Diagnostics</Text>
      
      <View style={[s.settingBlock, { backgroundColor: rowBg, marginBottom: 10 }]}>
        <View style={s.settingRow}>
          <Text style={[s.rowLabel, { color: itemTextColor }]}>Core Engine Version</Text>
          <Text style={[s.versionBadgeText, { color: activeAccent }]}>{APP_VERSION}</Text>
        </View>
      </View>
      <Text style={[s.uploadHint, { color: descTextColor, textAlign: 'left', paddingLeft: 4 }]}>Designed natively for optimal high-performance threading</Text>

    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 120 },
  screenTitle: { color: '#FFFFFF', fontSize: 22, fontStyle: 'italic', fontWeight: '800', letterSpacing: -0.2 },
  screenSub: { color: '#6B7280', fontSize: 11, marginTop: 1, marginBottom: 20 },
  
  sectionTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 4 },
  categoryDescription: { fontSize: 11, marginBottom: 12, lineHeight: 15 },
  textLight: { color: '#0F172A' },
  textSubLight: { color: '#6B7280' },
  
  presetList: { gap: 6, marginBottom: 16 },
  
  // Refactored to 46px Row Bounds for Tapping Targets compliance
  presetRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    borderRadius: RADIUS.sm, 
    paddingHorizontal: 14, 
    height: 46, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 }
  },
  presetName: { fontSize: 12, fontWeight: '600', letterSpacing: -0.05 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colorIndicator: { width: 8, height: 8, borderRadius: 4 },
  checkCircle: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold', marginTop: -1 },

  // Block containers for grouped categories
  settingBlock: { borderRadius: RADIUS.md, overflow: 'hidden', paddingHorizontal: 14 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, paddingVertical: 8 },
  rowLabel: { fontSize: 12, fontWeight: '700' },
  rowSubtext: { fontSize: 10, marginTop: 1, maxWidth: '85%' },
  divider: { height: 1, width: '100%' },
  versionBadgeText: { fontSize: 11, fontWeight: '700', fontFamily: 'monospace' },

  // Data Actions
  dangerActionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.15)' },
  dangerTitle: { color: '#EF4444', fontSize: 12, fontWeight: '700' },
  dangerSubtext: { fontSize: 10, marginTop: 1 },

  previewContainer: { marginBottom: SPACING.md },
  previewImage: { width: '100%', height: 100, borderRadius: RADIUS.md, marginBottom: SPACING.sm, resizeMode: 'cover' },
  uploadBtn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: RADIUS.sm, paddingVertical: 12, marginBottom: 6 },
  uploadText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  removeBtn: { backgroundColor: 'rgba(239, 68, 68, 0.05)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.25)', borderRadius: RADIUS.sm, paddingVertical: 10, alignItems: 'center' },
  removeBtnText: { color: '#EF4444', fontWeight: '700', fontSize: 12 },
  uploadHint: { fontSize: 10, textAlign: 'center', marginTop: 4 }
});