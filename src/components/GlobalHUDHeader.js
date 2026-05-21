// ============================================================
//  GlobalHUDHeader.js — Standalone Unified Progression HUD
//  Refactored for Infrastructure & Lifecycle Architecture
// ============================================================
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../utils/theme';

const LEVEL_TITLES = {
  1: 'MVP Prototype Dev',
  2: 'Native Stack Integrator',
  3: 'Production Environment',
  4: 'Analytics Architect',
  5: 'Retention Optimization',
  6: 'Data Layer Engineer',
  7: 'Scalable Microservices',
  8: 'CI/CD Automation Lead',
  9: 'Infrastructure Director',
  10: 'Ecosystem Architect',
};

export default function GlobalHUDHeader({ level, xp, streak }) {
  const currentTitle = LEVEL_TITLES[level] || 'Ecosystem Architect';
  const progressPercent = Math.min(Math.max(xp, 0), 100);

  // Dynamic system categorization mapping
  const getStageName = (lvl) => {
    if (lvl <= 3) return 'Stage 1: MVP Stack';
    if (lvl <= 6) return 'Stage 2: Validation';
    return 'Stage 3: Scaling';
  };

  return (
    <View style={s.hud}>
      {/* Infrastructure Stage Identity */}
      <View style={s.levelBlock}>
        <Text style={s.levelNum}>LV.{level}</Text>
        <Text style={s.levelTitle} numberOfLines={1} adjustsFontSizeToFit>
          {currentTitle}
        </Text>
      </View>

      {/* Analytics Tracking Engine Bar */}
      <View style={s.xpBlock}>
        <View style={s.xpTrack}>
          <View style={[s.xpFill, { width: `${progressPercent}%` }]} />
        </View>
        <View style={s.xpMetricsRow}>
          <Text style={s.xpLabel}>{xp} / 100 XP</Text>
          <Text style={[s.stageLabel, { color: level <= 3 ? '#10B981' : level <= 6 ? '#38BDF8' : '#F59E0B' }]}>
            {getStageName(level)}
          </Text>
        </View>
      </View>

      {/* Continuity System Counters */}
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
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm + 4,
    backgroundColor: COLORS.bg2,
    borderBottomWidth: 1, borderBottomColor: COLORS.border0,
    gap: SPACING.sm,
  },
  levelBlock: { width: 110 },
  levelNum:   { color: COLORS.cyan, fontSize: FONTS.sm, fontWeight: FONTS.black, letterSpacing: 1 },
  levelTitle: { color: COLORS.text2, fontSize: 9, fontWeight: '700', marginTop: 2, letterSpacing: 0.2, textTransform: 'uppercase' },

  xpBlock: { flex: 1, gap: 3 },
  xpTrack: {
    height: 5, backgroundColor: COLORS.bg4,
    borderRadius: RADIUS.full, overflow: 'hidden',
  },
  xpFill: {
    height: '100%', borderRadius: RADIUS.full,
    backgroundColor: COLORS.cyan,
    shadowColor: COLORS.cyan, shadowOpacity: 0.5, shadowRadius: 4,
  },
  xpMetricsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpLabel: { color: COLORS.text2, fontSize: 8, fontWeight: FONTS.semi },
  stageLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.3, textTransform: 'uppercase' },

  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.amberDim,
    borderWidth: 1, borderColor: COLORS.amber + '40',
    paddingHorizontal: SPACING.sm, paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  streakFire: { fontSize: 11 },
  streakNum:  { color: COLORS.amber, fontSize: FONTS.sm, fontWeight: FONTS.black },
});