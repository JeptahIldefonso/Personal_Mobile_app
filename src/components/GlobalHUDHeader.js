// ============================================================
//  GlobalHUDHeader.js — optional standalone HUD component
//  (App.js already includes an inline HUD — use this if you
//   want to import it separately in individual screens)
// ============================================================
import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../utils/theme';

export default function GlobalHUDHeader({ level, xp, streak, title }) {
  const levelTitle = title || 'Code Apprentice';

  return (
    <View style={s.hud}>
      {/* Level block */}
      <View style={s.levelBlock}>
        <Text style={s.levelNum}>LV.{level}</Text>
        <Text style={s.levelTitle}>{levelTitle}</Text>
      </View>

      {/* XP bar */}
      <View style={s.xpBlock}>
        <View style={s.xpTrack}>
          <View style={[s.xpFill, { width: `${xp}%` }]} />
        </View>
        <Text style={s.xpLabel}>{xp} / 100 XP</Text>
      </View>

      {/* Streak badge */}
      <View style={s.streakBadge}>
        <Text style={s.streakFire}>🔥</Text>
        <Text style={s.streakNum}>{streak}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hud: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm + 2,
    backgroundColor: COLORS.bg2,
    borderBottomWidth: 1, borderBottomColor: COLORS.border0,
    gap: SPACING.sm,
  },
  levelBlock: { minWidth: 60 },
  levelNum:   { color: COLORS.cyan, fontSize: FONTS.sm, fontWeight: FONTS.black, letterSpacing: 1 },
  levelTitle: { color: COLORS.text2, fontSize: 9, fontWeight: FONTS.medium, marginTop: 1, letterSpacing: 0.3 },

  xpBlock: { flex: 1, gap: 3 },
  xpTrack: {
    height: 5, backgroundColor: COLORS.bg4,
    borderRadius: RADIUS.full, overflow: 'hidden',
  },
  xpFill: {
    height: '100%', borderRadius: RADIUS.full,
    backgroundColor: COLORS.cyan,
    shadowColor: COLORS.cyan, shadowOpacity: 0.9, shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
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
});