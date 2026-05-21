// ============================================================
//   LearningScreen.js — System Architecture Engineering Manual
//   Handles high-contrast nested code arrays safely
// ============================================================
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

export default function LearningScreen({ theme }) {
  const isLight      = theme?.isLight;
  const activeBg     = theme?.bg || '#030712';
  const activeAccent = theme?.accent || '#00A877';

  return (
    <View style={[s.root, { backgroundColor: activeBg }]}>
      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header Block Title Area */}
        <Text style={[s.screenTitle, isLight && { color: '#1F2937' }]}>Engineering Handbook</Text>
        <Text style={[s.screenSub, { color: isLight ? '#4B5563' : '#72807B' }]}>Under the hood: Internal machine state & execution</Text>

        {/* SECTION 1 */}
        <View style={[s.sectionCard, { backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.02)', borderColor: isLight ? '#E5E7EB' : '#162F26' }]}>
          <Text style={[s.sectionNum, { color: activeAccent }]}>01.</Text>
          <Text style={[s.sectionTitle, isLight && { color: '#1F2937' }]}>Variables are Labels to Objects</Text>
          <Text style={[s.bodyText, { color: isLight ? '#4B5563' : '#A1A1AA' }]}>
            Python variables are not boxes holding structural values; they are live reference tags pointing directly to memory cluster addresses.
          </Text>
          
          <View style={[s.codeBox, { backgroundColor: isLight ? '#F3F4F6' : '#070D0B', borderColor: isLight ? '#E5E7EB' : '#162F26' }]}>
            <Text style={[s.codeText, { color: isLight ? '#1F2937' : '#FFFFFF' }]}>a = [1, 2]{'\n'}b = a{'\n'}b.append(3)</Text>
          </View>
          
          <Text style={[s.bodyText, { color: isLight ? '#4B5563' : '#A1A1AA' }]}>
            Both labels reference the exact same underlying list object configuration. Mutating elements via variable <Text style={s.codeInline}>b</Text> instantly alters array responses evaluated via <Text style={s.codeInline}>a</Text>.
          </Text>
        </View>

        {/* SECTION 2 */}
        <View style={[s.sectionCard, { backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.02)', borderColor: isLight ? '#E5E7EB' : '#162F26' }]}>
          <Text style={[s.sectionNum, { color: activeAccent }]}>02.</Text>
          <Text style={[s.sectionTitle, isLight && { color: '#1F2937' }]}>The Event Loop Execution Thread</Text>
          <Text style={[s.bodyText, { color: isLight ? '#4B5563' : '#A1A1AA' }]}>
            JavaScript operates via a single call stack stream engine. Asynchronous calls yield position tracking execution out into side-channel WebAPI frameworks.
          </Text>

          <View style={[s.diagramBox, { backgroundColor: isLight ? '#F3F4F6' : '#070D0B', borderColor: isLight ? '#E5E7EB' : '#162F26' }]}>
            <Text style={[s.diagramText, { color: isLight ? '#4B5563' : '#72807B' }]}>
              [Call Stack] —&gt; WebAPIs (setTimeout, fetch){'\n'}      ↑                              │{'\n'}  [Event Loop] &lt;—— [Callback Task Queue]
            </Text>
          </View>

          <Text style={[s.bodyText, { color: isLight ? '#4B5563' : '#A1A1AA' }]}>
            Once the runtime call stack returns completely to an empty status, items awaiting process positions within the task loop scale back onto processing channels.
          </Text>
        </View>

        {/* SECTION 3 */}
        <View style={[s.sectionCard, { backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.02)', borderColor: isLight ? '#E5E7EB' : '#162F26' }]}>
          <Text style={[s.sectionNum, { color: activeAccent }]}>03.</Text>
          <Text style={[s.sectionTitle, isLight && { color: '#1F2937' }]}>Cognitive Execution Complexity Matrix</Text>
          <Text style={[s.bodyText, { color: isLight ? '#4B5563' : '#A1A1AA' }]}>
            Reference documentation for assessing processing algorithm constraints across operations parameters:
          </Text>

          <View style={[s.tableBox, { backgroundColor: isLight ? '#F3F4F6' : '#070D0B', borderColor: isLight ? '#E5E7EB' : '#162F26' }]}>
            <View style={[s.tableRow, { borderBottomWidth: 0.5, borderBottomColor: isLight ? '#E5E7EB' : '#162F26' }]}>
              <Text style={[s.tableHead, { color: isLight ? '#1F2937' : '#FFFFFF' }]}>Structure Type</Text>
              <Text style={[s.tableHead, { color: isLight ? '#1F2937' : '#FFFFFF' }]}>Access Index</Text>
              <Text style={[s.tableHead, { color: isLight ? '#1F2937' : '#FFFFFF' }]}>Insert Term</Text>
            </View>
            <View style={s.tableRow}>
              <Text style={[s.tableCell, { color: isLight ? '#4B5563' : '#72807B' }]}>Array / List</Text>
              <Text style={s.tableValue}>O(1)</Text>
              <Text style={s.tableValue}>O(N)</Text>
            </View>
            <View style={s.tableRow}>
              <Text style={[s.tableCell, { color: isLight ? '#4B5563' : '#72807B' }]}>Hash / Dict</Text>
              <Text style={s.tableValue}>O(1)</Text>
              <Text style={s.tableValue}>O(1)</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 130 },
  screenTitle: { color: '#FFFFFF', fontSize: 23, fontStyle: 'italic', fontWeight: '800', letterSpacing: -0.2 },
  screenSub: { fontSize: 12, marginTop: 1, marginBottom: 20 },
  sectionCard: { padding: 14, borderRadius: 8, borderWidth: 1, marginBottom: 12 },
  sectionNum: { fontSize: 11, fontWeight: '900', marginBottom: 2 },
  sectionTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', marginBottom: 6 },
  bodyText: { fontSize: 12, lineHeight: 18, marginTop: 4, marginBottom: 4 },
  codeBox: { padding: 10, borderRadius: 6, borderWidth: 0.5, marginVertical: 8 },
  codeText: { fontFamily: 'monospace', fontSize: 11, lineHeight: 16 },
  codeInline: { color: '#E2E8F0', fontFamily: 'monospace', fontSize: 11, backgroundColor: '#142B23', paddingHorizontal: 3, borderRadius: 3 },
  diagramBox: { borderRadius: 6, padding: 8, alignItems: 'center', marginVertical: 8, borderWidth: 0.5 },
  diagramText: { fontFamily: 'monospace', fontSize: 10, lineHeight: 14 },
  tableBox: { borderRadius: 6, borderWidth: 0.5, marginTop: 8, overflow: 'hidden' },
  tableRow: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8 },
  tableHead: { flex: 1, fontSize: 10, fontWeight: '700' },
  tableCell: { flex: 1, fontSize: 10, fontWeight: '600' },
  tableValue: { flex: 1, color: '#10B981', fontFamily: 'monospace', fontSize: 10, fontWeight: '700' },
}); 