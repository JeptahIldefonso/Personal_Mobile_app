// ============================================================
//   LearnScreen.js — Compressed Architecture & Systems Guide
//   Low-profile scannable text · Italic subheaders · Silver/Gray UI
// ============================================================
import React from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function LearnScreen() {
  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header Block */}
        <Text style={s.screenTitle}>Engineering Handbook</Text>
        <Text style={s.screenSub}>Under the hood: Internal machine state & execution</Text>

        {/* SECTION 1 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>01.</Text>
          <Text style={s.sectionTitle}>Variables are Labels to Objects</Text>
          <Text style={s.bodyText}>Python variables are not boxes holding values; they are references pointing to memory addresses.</Text>
          
          <View style={s.codeBox}>
            <Text style={s.codeText}>a = [1, 2]{'\n'}b = a{'\n'}b.append(3)</Text>
          </View>
          
          <Text style={s.bodyText}>Both variables point to the <Text style={s.boldText}>exact same list object</Text>. Mutating one alters both.</Text>
          
          {/* Compressed Text-based Memory Diagram */}
          <View style={s.diagramBox}>
            <Text style={s.diagramText}>a ───┐{'\n'}     ▼{'\n'}   [1, 2, 3]{'\n'}     ▲{'\n'}b ───┘</Text>
          </View>

          <Text style={s.subHeader}>Mutable vs Immutable</Text>
          <Text style={s.bodyText}><Text style={s.boldText}>Immutable:</Text> int, float, string, tuple. Modifications produce new objects in memory.</Text>
          <Text style={s.bodyText}><Text style={s.boldText}>Mutable:</Text> list, dict, set. Mutates internally; memory space is preserved.</Text>
        </View>

        {/* SECTION 2 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>02.</Text>
          <Text style={s.sectionTitle}>Functions are Execution Contexts</Text>
          <Text style={s.bodyText}>Invocations allocate a temporary memory frame storing local scope, arguments, and return registers.</Text>
          
          <View style={s.diagramBox}>
            <Text style={s.diagramText}>[Call Stack Frame Ledger]{'\n'}main() ──► calculate() ──► multiply()</Text>
          </View>
          
          <Text style={s.bodyText}>Infinite recursive call growth results in a <Text style={s.boldText}>RecursionError</Text> due to strict local memory exhaustion.</Text>
        </View>

        {/* SECTION 3 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>03.</Text>
          <Text style={s.sectionTitle}>Loops are State Machines</Text>
          <Text style={s.bodyText}>For loops are syntactic sugar over stateful iterators tracking index state internally.</Text>
          <View style={s.codeBox}>
            <Text style={s.codeText}>iterator = iter([1, 2]){'\n'}x = next(iterator) # Returns 1</Text>
          </View>
        </View>

        {/* SECTION 4 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>04.</Text>
          <Text style={s.sectionTitle}>Asymptotic Performance Scaling</Text>
          <Text style={s.bodyText}><Text style={s.boldText}>O(1) - Constant Time:</Text> Array access. Computes address mathematical lookup instantly via: base + (index × item_size).</Text>
          <Text style={s.bodyText}><Text style={s.boldText}>O(n) - Linear Time:</Text> Scans entire scope sequentially. 1M elements require 1M lookup comparisons.</Text>
          <Text style={s.bodyText}><Text style={s.boldText}>O(log n) - Logarithmic:</Text> Binary cuts data landscape by 50% each operation step.</Text>
          <Text style={s.subHeader}>Nested Loop Overhead</Text>
          <Text style={s.bodyText}>Nested arrays yield <Text style={s.boldText}>O(n²)</Text> operations. Escalating an array to 10k items translates directly into 100M processing operations.</Text>
        </View>

        {/* SECTION 5 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>05.</Text>
          <Text style={s.sectionTitle}>Dictionaries are Hash Tables</Text>
          <Text style={s.bodyText}>Keys are processed via a hashing algorithm into integers, triggering an instantaneous jump to the location in memory without linear iterations.</Text>
          <Text style={s.bodyText}>Because keys rely on static stability, <Text style={s.boldText}>mutable objects (like lists) cannot serve as dict keys</Text>.</Text>
        </View>

        {/* SECTION 6 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>06.</Text>
          <Text style={s.sectionTitle}>Lists are Dynamic Arrays</Text>
          <Text style={s.bodyText}>Python continuously overallocates chunk blocks to maintain fast append overhead. However, executing <Text style={s.codeInline}>insert(0, val)</Text> triggers a costly O(n) memory right-shift operation.</Text>
        </View>

        {/* SECTION 7 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>07.</Text>
          <Text style={s.sectionTitle}>Memory Management & Garbage Collection</Text>
          <Text style={s.bodyText}>Objects maintain internal reference tracking tallies. The engine wipes allocations when the pointer references hit 0. Circular cross-references are dynamically detected by a secondary generation scavenger pass.</Text>
        </View>

        {/* SECTION 8 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>08.</Text>
          <Text style={s.sectionTitle}>System Internals & Asynchronous Architecture</Text>
          <Text style={s.bodyText}>Python sacrifices bare-metal runtime speed for hyper-optimized developer throughput due to runtime typing and object encapsulation wrappers.</Text>
          <Text style={s.subHeader}>Concurrency & Async</Text>
          <Text style={s.bodyText}>Async engines implement an Event Loop to pause pending I/O operations and switch execution pipelines, unlocking hyper-scalable parallel performance patterns.</Text>
        </View>

        {/* SECTION 9 */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>09.</Text>
          <Text style={s.sectionTitle}>Neural Network Computation Matricies</Text>
          <Text style={s.bodyText}>Machine Learning models are matrix transformations, not magic boxes. Each unit computes data using linear equations modified by scaling weights.</Text>
          <View style={s.codeBox}>
            <Text style={s.codeText}>y = f(wx + b)   # [Inputs × Weights] + Bias</Text>
          </View>
          <Text style={s.bodyText}>Optimization algorithms (Gradient Descent) iteratively compute loss slopes to systematically guide parameters toward structural minimum error states.</Text>
        </View>

        {/* SECTION 10 — OVERLOAD SYSTEMS */}
        <View style={s.sectionCard}>
          <Text style={s.sectionNum}>10.</Text>
          <Text style={s.sectionTitle}>Overload: When Systems Exceed Limits</Text>
          <Text style={s.bodyText}>Overload occurs when a system is pushed beyond its operational capacity. Each layer of the Python runtime has a distinct failure signature.</Text>

          {/* 10A */}
          <Text style={s.subHeader}>Call Stack Overload</Text>
          <Text style={s.bodyText}>Every function call pushes a new frame onto the stack. Python limits this pool to default <Text style={s.boldText}>1,000 frames</Text> to protect physical memory resources.</Text>
          <View style={s.diagramBox}>
            <Text style={s.diagramText}>frame 1: main(){'\n'}frame 2:   └─ recurse(){'\n'}frame 3:        └─ recurse(){'\n'}frame N:             └─ 💥 RecursionError</Text>
          </View>
          <View style={s.codeBox}>
            <Text style={s.codeText}>import sys{'\n'}sys.setrecursionlimit(5000) # Raise pool capacity{'\n'}{'\n'}# Fix: Convert recursion logic to sequential loops{'\n'}while n &gt; 1: result *= n; n -= 1</Text>
          </View>

          {/* 10B */}
          <Text style={s.subHeader}>Nested Loop Overload — O(n²)</Text>
          <Text style={s.bodyText}>Nesting arrays multiplies work complexity. A triple nested structure running 1,000 items cascades into <Text style={s.boldText}>O(n³)</Text>—meaning 1 billion independent operations.</Text>
          <View style={s.codeBox}>
            <Text style={s.codeText}># Optimization strategy: Flatten lookups via sets{'\n'}seen = set(){'\n'}for x in arr:{'\n'}    if target - x in seen: return True{'\n'}    seen.add(x)</Text>
          </View>

          {/* 10C */}
          <Text style={s.subHeader}>Memory Overload — Circular References</Text>
          <Text style={s.bodyText}>Circular links permanently freeze reference tracks above 0, bleeding active heap allocations until an explicit scavenger generation pass executes.</Text>
          <View style={s.diagramBox}>
            <Text style={s.diagramText}>node_A → points to node_B{'\n'}node_B → points back to node_A{'\n'}refcounts permanently &gt; 0 (Memory Leak)</Text>
          </View>
          <View style={s.codeBox}>
            <Text style={s.codeText}>import weakref, gc{'\n'}node_B['link'] = weakref.ref(node_A) # Prevent loops{'\n'}gc.collect() # Force manual tracking sweeps</Text>
          </View>

          {/* 10D */}
          <Text style={s.subHeader}>Async Event Loop Overload</Text>
          <Text style={s.bodyText}>Async handles cooperative switching. Heavy synchronous CPU tasks lacking clear <Text style={s.codeInline}>await</Text> points completely stall execution tickers across all active tasks.</Text>
          <View style={s.codeBox}>
            <Text style={s.codeText}># Offload blocking operations to thread pools{'\n'}import asyncio{'\n'}await loop.run_in_executor(None, heavy_cpu_task)</Text>
          </View>

          {/* 10E */}
          <Text style={s.subHeader}>List Insert Overload — O(n) Shift</Text>
          <Text style={s.bodyText}>Running <Text style={s.codeInline}>insert(0, val)</Text> forces sequential right-shifting blocks for every entry in memory array chains.</Text>
          <View style={s.diagramBox}>
            <Text style={s.diagramText}>[ A ][ B ][ C ] ──► insert front ──► shift [ A → ][ B → ][ C → ]</Text>
          </View>
          <View style={s.codeBox}>
            <Text style={s.codeText}>from collections import deque{'\n'}q = deque(){'\n'}q.appendleft(item) # Constant O(1) double-linked cost</Text>
          </View>

          {/* Summary Table */}
          <Text style={s.subHeader}>Overload Quick Reference</Text>
          <View style={s.tableBox}>
            <View style={s.tableRow}>
              <Text style={s.tableHead}>Type</Text>
              <Text style={s.tableHead}>Symptom</Text>
              <Text style={s.tableHead}>Fix</Text>
            </View>
            <View style={s.tableDivider} />
            <View style={s.tableRow}>
              <Text style={s.tableCell}>Stack</Text>
              <Text style={s.tableCell}>RecursionError</Text>
              <Text style={s.tableCell}>Iterate / memoize</Text>
            </View>
            <View style={s.tableRow}>
              <Text style={s.tableCell}>O(n²) Loop</Text>
              <Text style={s.tableCell}>Lag / Timeouts</Text>
              <Text style={s.tableCell}>Hash set lookup</Text>
            </View>
            <View style={s.tableRow}>
              <Text style={s.tableCell}>Circular Ref</Text>
              <Text style={s.tableCell}>Memory Growth</Text>
              <Text style={s.tableCell}>weakref / gc sweep</Text>
            </View>
            <View style={s.tableRow}>
              <Text style={s.tableCell}>Async Block</Text>
              <Text style={s.tableCell}>Frozen Threads</Text>
              <Text style={s.tableCell}>run_in_executor</Text>
            </View>
            <View style={s.tableRow}>
              <Text style={s.tableCell}>List Insert</Text>
              <Text style={s.tableCell}>Front-load delay</Text>
              <Text style={s.tableCell}>collections.deque</Text>
            </View>
          </View>
        </View>

        {/* Footer Mindset Card */}
        <View style={s.footerCard}>
          <Text style={s.footerTitle}>The Transformation</Text>
          <Text style={s.footerText}>Beginners focus purely on writing functional syntax. Engineers focus exhaustively on mapping out how the underlying machine system behaves internally.</Text>
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040907' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 60 },

  screenTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontStyle: 'italic',
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  screenSub: { color: '#72807B', fontSize: 12, marginTop: 1, marginBottom: 20 },

  sectionCard: {
    backgroundColor: '#09120F',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#162F26',
    padding: 12,
    marginBottom: 12,
  },
  sectionNum: {
    color: '#72807B',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 2,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  subHeader: {
    color: '#FFFFFF',
    fontSize: 12,
    fontStyle: 'italic',
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 4,
  },
  bodyText: {
    color: '#A1A1AA',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 6,
  },
  boldText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  codeBox: {
    backgroundColor: '#0F1E19',
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#162F26',
    padding: 8,
    marginVertical: 6,
  },
  codeText: {
    color: '#E2E8F0',
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 16,
  },
  codeInline: {
    color: '#FFFFFF',
    fontFamily: 'monospace',
    fontSize: 12,
    backgroundColor: '#0F1E19',
    paddingHorizontal: 4,
  },

  diagramBox: {
    backgroundColor: '#070D0B',
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
    marginVertical: 6,
    borderWidth: 0.5,
    borderColor: '#162F26',
  },
  diagramText: {
    color: '#72807B',
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 14,
  },

  // Quick reference table styles
  tableBox: {
    backgroundColor: '#070D0B',
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#162F26',
    marginTop: 6,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tableHead: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  tableCell: {
    flex: 1,
    color: '#A1A1AA',
    fontSize: 11,
    lineHeight: 15,
  },
  tableDivider: {
    height: 0.5,
    backgroundColor: '#162F26',
    marginHorizontal: 8,
  },

  footerCard: {
    borderWidth: 1,
    borderColor: '#3F3F46',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    backgroundColor: '#0F0F11',
  },
  footerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontStyle: 'italic',
    fontWeight: '800',
    marginBottom: 4,
  },
  footerText: {
    color: '#A1A1AA',
    fontSize: 12,
    lineHeight: 16,
  },
});