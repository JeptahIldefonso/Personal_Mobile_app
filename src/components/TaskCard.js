// ============================================================
//   TaskCard.js — Complete Independent View Node
//   Resolves multi-tab color mapping and checked status
// ============================================================
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { RADIUS, SPACING } from '../utils/theme';

export default function TaskCard({ item, onToggle, onDelete, theme }) {
  const isDone = item.completed;
  
  // Safeguard values if individual tabs pass an unmapped object reference
  const activeAccent = theme?.accent || '#00A877';
  const isLight      = theme?.isLight;

  return (
    <View style={[
      s.card,
      { backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.02)', borderColor: isLight ? '#E5E7EB' : '#162F26' },
      isDone && { opacity: 0.45 }
    ]}>
      {/* Checkbox Trigger Toggle */}
      <TouchableOpacity 
        style={[
          s.checkbox, 
          { borderColor: isLight ? '#9CA3AF' : '#162F26' },
          isDone && { backgroundColor: activeAccent, borderColor: activeAccent }
        ]} 
        onPress={() => onToggle(item.id)}
        activeOpacity={0.7}
      >
        {isDone && <Text style={s.checkMark}>✓</Text>}
      </TouchableOpacity>

      {/* Main Metadata Text Stack */}
      <View style={s.content}>
        <Text style={[
          s.title, 
          { color: isLight ? '#1F2937' : '#E2E8F0' },
          isDone && s.strike,
          isDone && { color: isLight ? '#9CA3AF' : '#52635E' }
        ]}>
          {item.title}
        </Text>
        <Text style={[s.meta, { color: isLight ? '#4B5563' : '#72807B' }]}>
          {item.day} • {item.time} {item.priority ? `[${item.priority}]` : ''}
        </Text>
      </View>

      {/* Inline Delete Button Widget */}
      <TouchableOpacity onPress={() => onDelete(item)} style={s.deleteBtn} activeOpacity={0.6}>
        <Text style={[s.deleteText, { color: isLight ? '#9CA3AF' : '#52635E' }]}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 1, gap: SPACING.sm, marginBottom: 8 },
  checkbox: { width: 22, height: 22, borderRadius: RADIUS.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  content: { flex: 1 },
  title: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  strike: { textDecorationLine: 'line-through' },
  meta: { fontSize: 11, fontWeight: '500' },
  deleteBtn: { padding: SPACING.xs },
  deleteText: { fontSize: 14, fontWeight: '600' },
});