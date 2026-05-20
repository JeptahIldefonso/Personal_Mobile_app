// ============================================================
//  DocsScreen.js — Engineering Journal
//  Folder tabs · Search filter · Polished entry cards
// ============================================================
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, Image, StyleSheet, Dimensions, Modal,
  ScrollView, KeyboardAvoidingView, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, RADIUS, SPACING } from '../utils/theme';

const DEFAULT_FOLDERS = ['School Projects', 'Art & Layouts', 'Code Snippets'];
const W = Dimensions.get('window').width;

export default function DocsScreen({ triggerXp, triggerUndo }) {
  const [folders,       setFolders]       = useState(DEFAULT_FOLDERS);
  const [activeFolder,  setActiveFolder]  = useState(DEFAULT_FOLDERS[0]);
  const [documents,     setDocuments]     = useState([]);
  const [search,        setSearch]        = useState('');
  const [docNote,       setDocNote]       = useState('');
  const [imgUri,        setImgUri]        = useState(null);
  const [addModal,      setAddModal]      = useState(false);
  const [folderModal,   setFolderModal]   = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [f, d] = await Promise.all([
      AsyncStorage.getItem('@journal_folders'),
      AsyncStorage.getItem('@journal_docs'),
    ]);
    if (f) setFolders(JSON.parse(f));
    if (d) setDocuments(JSON.parse(d));
  };

  const persist = async (f, d) => {
    const ops = [];
    if (f) ops.push(['@journal_folders', JSON.stringify(f)]);
    if (d) ops.push(['@journal_docs',    JSON.stringify(d)]);
    await AsyncStorage.multiSet(ops);
  };

  const pickImage = async () => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) return;
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.8,
    });
    if (!r.canceled) setImgUri(r.assets[0].uri);
  };

  const saveDoc = async () => {
    if (!docNote.trim() || !imgUri) return;
    const entry = {
      id: Date.now().toString(), folder: activeFolder,
      description: docNote.trim(), imageUri: imgUri,
      dateString: new Date().toLocaleDateString('en-PH', {
        month: 'short', day: 'numeric', year: 'numeric'
      }),
    };
    const updated = [entry, ...documents];
    setDocuments(updated);
    await persist(null, updated);
    setDocNote(''); setImgUri(null); setAddModal(false);
    triggerXp(25);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const deleteDoc = async (id) => {
    const updated = documents.filter(d => d.id !== id);
    setDocuments(updated);
    await persist(null, updated);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const addFolder = async () => {
    if (!newFolderName.trim()) return;
    const updated = [...folders, newFolderName.trim()];
    setFolders(updated);
    setActiveFolder(newFolderName.trim());
    await persist(updated, null);
    setNewFolderName(''); setFolderModal(false);
  };

  const filtered = documents.filter(
    d => d.folder === activeFolder &&
    d.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={s.root}>
      {/* ── Fixed top section ─────────────────────────── */}
      <View style={s.topSection}>
        <Text style={s.screenTitle}>Journal</Text>
        <Text style={s.screenSub}>{filtered.length} entries in {activeFolder}</Text>

        {/* Search bar */}
        <View style={s.searchWrap}>
          <Text style={s.searchIcon}>⌕</Text>
          <TextInput
            placeholder="Search notes..."
            placeholderTextColor={COLORS.text2}
            value={search} onChangeText={setSearch}
            style={s.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={s.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Folder tabs */}
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          style={s.folderScroll} contentContainerStyle={s.folderContent}
        >
          {folders.map(f => {
            const active = f === activeFolder;
            const count  = documents.filter(d => d.folder === f).length;
            return (
              <TouchableOpacity
                key={f}
                style={[s.folderTab, active && s.folderTabActive]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveFolder(f); }}
                activeOpacity={0.7}
              >
                <Text style={[s.folderText, active && s.folderTextActive]}>
                  {f}
                </Text>
                {count > 0 && (
                  <View style={[s.folderCount, active && s.folderCountActive]}>
                    <Text style={[s.folderCountText, active && { color: COLORS.textInvert }]}>{count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={s.addFolderBtn} onPress={() => setFolderModal(true)}>
            <Text style={s.addFolderText}>+ Folder</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* ── Entry list ────────────────────────────────── */}
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyIcon}>◈</Text>
            <Text style={s.emptyTitle}>No entries yet</Text>
            <Text style={s.emptySub}>Tap "+ Log Entry" to add your first one</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={s.entryCard}>
            <View style={s.entryHeader}>
              <Text style={s.entryDate}>{item.dateString}</Text>
              <TouchableOpacity onPress={() => deleteDoc(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={s.deleteBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            <Image source={{ uri: item.imageUri }} style={s.entryImg} resizeMode="cover" />
            <Text style={s.entryNote}>{item.description}</Text>
          </View>
        )}
      />

      {/* ── FAB ───────────────────────────────────────── */}
      <TouchableOpacity style={s.fab} onPress={() => setAddModal(true)} activeOpacity={0.85}>
        <Text style={s.fabText}>+ Log Entry</Text>
      </TouchableOpacity>

      {/* ── Add Entry Modal ───────────────────────────── */}
      <Modal visible={addModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <View style={m.overlay}>
            <View style={m.sheet}>
              <View style={m.handle} />
              <Text style={m.title}>New Entry · {activeFolder}</Text>

              <TouchableOpacity style={m.imgPicker} onPress={pickImage} activeOpacity={0.8}>
                {imgUri
                  ? <Image source={{ uri: imgUri }} style={m.imgPreview} />
                  : <View style={m.imgPlaceholder}>
                      <Text style={m.imgIcon}>📸</Text>
                      <Text style={m.imgHint}>Tap to attach screenshot or photo</Text>
                    </View>
                }
              </TouchableOpacity>

              <TextInput
                placeholder="Notes, observations, references..."
                placeholderTextColor={COLORS.text2}
                multiline numberOfLines={4}
                value={docNote} onChangeText={setDocNote}
                style={m.textArea}
              />

              <View style={m.btnRow}>
                <TouchableOpacity style={m.cancelBtn} onPress={() => { setAddModal(false); setDocNote(''); setImgUri(null); }}>
                  <Text style={m.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[m.saveBtn, (!docNote.trim() || !imgUri) && m.saveBtnDisabled]}
                  onPress={saveDoc} activeOpacity={0.85}
                >
                  <Text style={m.saveText}>Save Entry</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Add Folder Modal ──────────────────────────── */}
      <Modal visible={folderModal} animationType="fade" transparent>
        <View style={m.overlay}>
          <View style={[m.sheet, { paddingBottom: SPACING.lg }]}>
            <View style={m.handle} />
            <Text style={m.title}>New Folder</Text>
            <TextInput
              placeholder="Folder name..."
              placeholderTextColor={COLORS.text2}
              value={newFolderName} onChangeText={setNewFolderName}
              style={m.textArea}
              autoFocus
            />
            <View style={m.btnRow}>
              <TouchableOpacity style={m.cancelBtn} onPress={() => setFolderModal(false)}>
                <Text style={m.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={m.saveBtn} onPress={addFolder} activeOpacity={0.85}>
                <Text style={m.saveText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg1 },

  topSection: {
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl,
    backgroundColor: COLORS.bg1,
    borderBottomWidth: 1, borderBottomColor: COLORS.border0,
    paddingBottom: SPACING.sm,
  },
  screenTitle: { color: COLORS.text0, fontSize: FONTS.xl, fontWeight: FONTS.black, letterSpacing: -0.5 },
  screenSub:   { color: COLORS.text2, fontSize: FONTS.sm, marginTop: 2, marginBottom: SPACING.md },

  // Search
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg3, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border1,
    paddingHorizontal: SPACING.md, marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  searchIcon:  { color: COLORS.text2, fontSize: FONTS.md },
  searchInput: { flex: 1, color: COLORS.text0, fontSize: FONTS.sm, paddingVertical: SPACING.sm + 2 },
  clearBtn:    { color: COLORS.text2, fontSize: FONTS.sm, padding: 4 },

  // Folder tabs
  folderScroll:  { marginBottom: SPACING.xs },
  folderContent: { gap: SPACING.xs, paddingBottom: SPACING.sm },
  folderTab: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.xs,
    backgroundColor: COLORS.bg3, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: COLORS.border1,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
  },
  folderTabActive: { backgroundColor: COLORS.cyan, borderColor: COLORS.cyan },
  folderText:      { color: COLORS.text1, fontSize: FONTS.sm, fontWeight: FONTS.semi },
  folderTextActive:{ color: COLORS.textInvert, fontWeight: FONTS.black },
  folderCount: {
    backgroundColor: COLORS.border1, borderRadius: RADIUS.full,
    paddingHorizontal: 5, paddingVertical: 1,
  },
  folderCountActive: { backgroundColor: COLORS.textInvert + '30' },
  folderCountText:   { color: COLORS.text1, fontSize: 9, fontWeight: FONTS.black },
  addFolderBtn: {
    borderWidth: 1, borderColor: COLORS.cyan + '50', borderStyle: 'dashed',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
  },
  addFolderText: { color: COLORS.cyan, fontSize: FONTS.sm, fontWeight: FONTS.semi },

  listContent: { padding: SPACING.lg, paddingBottom: 100 },

  // Entry card
  entryCard: {
    backgroundColor: COLORS.bg2, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border1,
    marginBottom: SPACING.md, overflow: 'hidden',
  },
  entryHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.border0,
  },
  entryDate:   { color: COLORS.cyan, fontSize: FONTS.xs, fontWeight: FONTS.semi },
  deleteBtn:   { color: COLORS.rose, fontSize: FONTS.sm, fontWeight: FONTS.bold, padding: 2 },
  entryImg:    { width: '100%', height: W * 0.5 },
  entryNote:   { color: COLORS.text0, fontSize: FONTS.sm, lineHeight: 20, padding: SPACING.md },

  // FAB
  fab: {
    position: 'absolute', bottom: SPACING.lg, right: SPACING.lg,
    backgroundColor: COLORS.cyan, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm + 3,
    shadowColor: COLORS.cyan, shadowOpacity: 0.4,
    shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8,
  },
  fabText: { color: COLORS.textInvert, fontSize: FONTS.sm, fontWeight: FONTS.black },

  // Empty
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl * 2 },
  emptyIcon:  { fontSize: 40, color: COLORS.text2, marginBottom: SPACING.sm },
  emptyTitle: { color: COLORS.text1, fontSize: FONTS.md, fontWeight: FONTS.semi },
  emptySub:   { color: COLORS.text2, fontSize: FONTS.sm, marginTop: 4 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(2,5,15,0.9)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.bg2, borderTopLeftRadius: RADIUS.xl + 4,
    borderTopRightRadius: RADIUS.xl + 4, borderWidth: 1,
    borderColor: COLORS.border1, padding: SPACING.lg, paddingTop: SPACING.md,
  },
  handle: {
    width: 36, height: 4, borderRadius: RADIUS.full,
    backgroundColor: COLORS.border1, alignSelf: 'center', marginBottom: SPACING.md,
  },
  title: {
    color: COLORS.cyan, fontSize: FONTS.sm, fontWeight: FONTS.black,
    letterSpacing: 1.2, marginBottom: SPACING.md,
  },
  imgPicker: {
    height: 180, borderRadius: RADIUS.lg, overflow: 'hidden',
    marginBottom: SPACING.md, backgroundColor: COLORS.bg3,
    borderWidth: 1, borderColor: COLORS.border1,
  },
  imgPreview: { width: '100%', height: '100%' },
  imgPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm },
  imgIcon: { fontSize: 32 },
  imgHint: { color: COLORS.text1, fontSize: FONTS.sm, textAlign: 'center' },
  textArea: {
    backgroundColor: COLORS.bg3, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border1,
    padding: SPACING.md, color: COLORS.text0, fontSize: FONTS.sm,
    minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.md,
  },
  btnRow:     { flexDirection: 'row', gap: SPACING.sm },
  cancelBtn: {
    flex: 1, padding: SPACING.md, borderRadius: RADIUS.md,
    alignItems: 'center', backgroundColor: COLORS.bg3,
    borderWidth: 1, borderColor: COLORS.border1,
  },
  cancelText: { color: COLORS.text1, fontWeight: FONTS.semi },
  saveBtn: {
    flex: 1, padding: SPACING.md, borderRadius: RADIUS.md,
    alignItems: 'center', backgroundColor: COLORS.cyan,
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveText: { color: COLORS.textInvert, fontWeight: FONTS.black },
});