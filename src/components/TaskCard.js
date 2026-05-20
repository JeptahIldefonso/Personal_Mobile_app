// ============================================================
//  TaskCard.js — Premium task row
//  Priority glow border · Animated checkbox · Clean layout
// ============================================================
import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, RADIUS, SPACING, PRIORITY_COLORS } from '../utils/theme';

export default function TaskCard({ item, onToggle, onDelete }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const pColor = PRIORITY_COLORS[item.priority]?.color ?? COLORS.cyan;
  const pDim   = PRIORITY_COLORS[item.priority]?.dim   ?? COLORS.cyanDim;

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Bounce animation
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80,  useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true, tension: 120 }),
    ]).start();
    onToggle(item.id);
  };

  return (
    <Animated.View style={[s.wrapper, { transform: [{ scale: scaleAnim }] }]}>
      {/* Priority glow edge */}
      <View style={[s.glowEdge, { backgroundColor: pColor }]} />

      <View style={s.card}>
        {/* Checkbox */}
        <TouchableOpacity onPress={handleToggle} style={s.checkWrap} activeOpacity={0.7}>
          <View style={[
            s.checkbox,
            item.completed && { backgroundColor: pColor, borderColor: pColor }
          ]}>
            {item.completed && <Text style={s.checkmark}>✓</Text>}
          </View>
        </TouchableOpacity>

        {/* Text block */}
        <View style={s.textBlock}>
          <Text style={[s.title, item.completed && s.titleDone]} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={s.metaRow}>
            <Text style={s.metaText}>⏰ {item.time}</Text>
            <View style={s.dot} />
            <View style={[s.typePill, { backgroundColor: pDim, borderColor: pColor + '60' }]}>
              <Text style={[s.typeText, { color: pColor }]}>{item.priority}</Text>
            </View>
          </View>
        </View>

        {/* Right block */}
        <View style={s.rightBlock}>
          <View style={s.dayBadge}>
            <Text style={s.dayText}>{item.day ? item.day.slice(0, 3).toUpperCase() : 'ANY'}</Text>
          </View>
          <TouchableOpacity onPress={() => onDelete(item)} style={s.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={s.deleteIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrapper: { marginBottom: SPACING.sm + 2 },

  glowEdge: {
    position: 'absolute', left: 0, top: 6, bottom: 6,
    width: 3, borderRadius: RADIUS.full, zIndex: 1,
  },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg2,
    borderWidth: 1, borderColor: COLORS.border0,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md, paddingRight: SPACING.md,
    paddingLeft: SPACING.lg + 4,   // offset for glow edge
    gap: SPACING.sm,
  },

  checkWrap: { padding: 2 },
  checkbox: {
    width: 22, height: 22, borderRadius: 7,
    borderWidth: 1.5, borderColor: COLORS.border1,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.bg3,
  },
  checkmark: { color: COLORS.textInvert, fontSize: 12, fontWeight: FONTS.black },

  textBlock: { flex: 1, gap: 4 },
  title: { color: COLORS.text0, fontSize: FONTS.base, fontWeight: FONTS.semi },
  titleDone: { color: COLORS.text2, textDecorationLine: 'line-through' },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs + 2 },
  metaText: { color: COLORS.text1, fontSize: FONTS.xs },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: COLORS.text2 },

  typePill: {
    borderWidth: 1, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.xs + 2, paddingVertical: 2,
  },
  typeText: { fontSize: 9, fontWeight: FONTS.black, letterSpacing: 0.5 },

  rightBlock: { alignItems: 'flex-end', gap: SPACING.xs + 2 },
  dayBadge: {
    backgroundColor: COLORS.bg3, borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.xs + 2, paddingVertical: 3,
    borderWidth: 1, borderColor: COLORS.border1,
  },
  dayText: { color: COLORS.cyan, fontSize: 9, fontWeight: FONTS.black, letterSpacing: 0.8 },

  deleteBtn: { padding: 2 },
  deleteIcon: { color: COLORS.rose, fontSize: 13, fontWeight: FONTS.bold },
});