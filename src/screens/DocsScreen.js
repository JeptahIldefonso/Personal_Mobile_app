// ============================================================
//  DocsScreen.js — Continuous Consistency Logs
//  Visual validation history cards & category organization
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

const DEFAULT_FOLDERS = ['Routine Assets', 'Progress Shots', 'Execution Notes'];
const W = Dimensions.get('window').width;

export default function DocsScreen({ triggerUndo }) {
  const [folders,       setFolders]       = useState(DEFAULT_FOLDERS);
  const [activeFolder,  setActiveFolder]  = useState(DEFAULT_FOLDERS[0]);
  const [documents,     setDocuments]     = useState([]);
  const [search,        setSearch]        = useState('');
  const [docNote,       setDocNote]       = useState('');
  const [imgUri,        setImgUri]        = useState(null);
  const [addModal,      setAddModal]      = useState(false);
  const [folderModal,   setFolderModal]   = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    try {
      const stored = await AsyncStorage.getItem('@user_docs');
      const storedFolders = await AsyncStorage.getItem('@user_doc_folders');
      if (stored) setDocuments(JSON.parse(stored));
      if (storedFolders) setFolders(JSON.parse(storedFolders));
    } catch (e) {
      console.error(e);
    }
  };

  const saveDocs = async (newDocs) => {
    setDocuments(newDocs);
    await AsyncStorage.setItem('@user_docs', JSON.stringify(newDocs));
  };

  const handleAddFolder = async () => {
    if (!newFolderName.trim()) return;
    const updated = [...folders, newFolderName.trim()];
    setFolders(updated);
    setActiveFolder(newFolderName.trim());
    setNewFolderName('');
    setFolderModal(false);
    await AsyncStorage.setItem('@user_doc_folders', JSON.stringify(updated));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
    });
    if (!res.canceled && res.assets && res.assets.length > 0) {
      setImgUri(res.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!docNote.trim() && !imgUri) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const newDoc = {
      id: Date.now().toString(),
      folder: activeFolder,
      note: docNote.trim(),
      image: imgUri,
      timestamp: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    const updated = [newDoc, ...documents];
    await saveDocs(updated);
    setDocNote('');
    setImgUri(null);
    setAddModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = (doc) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const filtered = documents.filter(d => d.id !== doc.id);
    saveDocs(filtered);
    triggerUndo(doc, 'DOC');
  };

  const filteredDocs = documents.filter(d => {
    const matchFolder = d.folder === activeFolder;
    const matchSearch = d.note.toLowerCase().includes(search.toLowerCase());
    return matchFolder && matchSearch;
  });

  return (
    <View style={s.root}>
      <View style={s.folderBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.folderScroll}>
          {folders.map(f => {
            const active = f === activeFolder;
            return (
              <TouchableOpacity key={f} style={[s.folderTab, active && s.folderTabActive]} onPress={() => setActiveFolder(f)}>
                <Text style={[s.folderText, active && s.folderTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={s.addFolderBtn} onPress={() => setFolderModal(true)}>
            <Text style={s.addFolderIcon}>＋</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={filteredDocs}
        keyExtractor={item => item.id}
        contentContainerStyle={s.listContent}
        ListHeaderComponent={
          <View style={s.headerWrap}>
            <TextInput
              placeholder="Search reference history..."
              placeholderTextColor="#52635E"
              value={search}
              onChangeText={setSearch}
              style={s.searchBar}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={s.docCard}>
            <View style={s.cardHeader}>
              <Text style={s.cardTime}>{item.timestamp}</Text>
              <TouchableOpacity onPress={() => handleDelete(item)} style={s.delBtn}>
                <Text style={s.delText}>✕</Text>
              </TouchableOpacity>
            </View>
            {item.image && <Image source={{ uri: item.image }} style={s.cardImage} resizeMode="cover" />}
            {item.note ? <Text style={s.cardNote}>{item.note}</Text> : null}
          </View>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyIcon}>◈</Text>
            <Text style={s.emptyTitle}>Log Empty</Text>
            <Text style={s.emptySub}>Capture context notes or images to back up your streak</Text>
          </View>
        }
      />

      <TouchableOpacity style={s.fab} onPress={() => setAddModal(true)} activeOpacity={0.85}>
        <Text style={s.fabText}>＋</Text>
      </TouchableOpacity>

      <Modal visible={folderModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.dialogSheet}>
            <Text style={s.modalTitle}>New Tracking Context</Text>
            <TextInput
              placeholder="Context category label..."
              placeholderTextColor="#52635E"
              value={newFolderName}
              onChangeText={setNewFolderName}
              style={s.modalInput}
              autoFocus
            />
            <View style={s.btnRow}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setFolderModal(false)}>
                <Text style={s.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.confirmBtn} onPress={handleAddFolder}>
                <Text style={s.confirmText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={addModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <View style={s.fullSheet}>
            <View style={s.sheetHandle} />
            <Text style={s.title}>LOG ENTRY: {activeFolder.toUpperCase()}</Text>
            
            <TouchableOpacity style={s.imgPicker} onPress={pickImage} activeOpacity={0.75}>
              {imgUri ? (
                <Image source={{ uri: imgUri }} style={s.imgPreview} />
              ) : (
                <View style={s.imgPlaceholder}>
                  <Text style={s.imgIcon}>📷</Text>
                  <Text style={s.imgHint}>Attach Verification Image (Optional)</Text>
                </View>
              )}
            </TouchableOpacity>

            <TextInput
              placeholder="Document execution performance, notes, or variables..."
              placeholderTextColor="#52635E"
              value={docNote}
              onChangeText={setDocNote}
              multiline
              style={s.textArea}
            />

            <View style={s.btnRow}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => { setAddModal(false); setImgUri(null); setDocNote(''); }}>
                <Text style={s.cancelText}>Dismiss</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.confirmBtn} onPress={handleSave}>
                <Text style={s.confirmText}>Save Entry</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent' },
  folderBar: { height: 46, backgroundColor: 'rgba(0,0,0,0.3)', borderBottomWidth: 1, borderBottomColor: COLORS.border0 },
  folderScroll: { paddingHorizontal: SPACING.md, alignItems: 'center', gap: SPACING.sm },
  folderTab: { paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.full, backgroundColor: COLORS.bg3 },
  folderTabActive: { backgroundColor: '#FFFFFF' },
  folderText: { color: COLORS.text2, fontSize: FONTS.xs, fontWeight: FONTS.semi },
  folderTextActive: { color: '#000000', fontWeight: FONTS.bold },
  addFolderBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.bg4, alignItems: 'center', justifyContent: 'center' },
  addFolderIcon: { color: COLORS.text2, fontSize: 12, fontWeight: '700' },
  listContent: { paddingHorizontal: SPACING.lg, paddingBottom: 140 },
  headerWrap: { paddingTop: SPACING.md, marginBottom: SPACING.sm },
  searchBar: { backgroundColor: COLORS.bg2, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border1, paddingHorizontal: SPACING.md, paddingVertical: 8, color: '#FFFFFF', fontSize: FONTS.sm },
  docCard: { backgroundColor: COLORS.bg2, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border1, padding: SPACING.md, marginBottom: SPACING.md, gap: SPACING.sm },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTime: { color: COLORS.text2, fontSize: 11, fontWeight: FONTS.medium },
  delBtn: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  delText: { color: COLORS.text3, fontSize: 11 },
  cardImage: { width: '100%', height: (W - 40) * 0.55, borderRadius: RADIUS.md, backgroundColor: COLORS.bg3 },
  cardNote: { color: COLORS.text1, fontSize: FONTS.sm, lineHeight: 18, fontWeight: FONTS.medium },
  empty: { alignItems: 'center', paddingVertical: 80, gap: 4 },
  emptyIcon: { fontSize: 32, color: COLORS.border1 },
  emptyTitle: { color: COLORS.text1, fontSize: FONTS.base, fontWeight: FONTS.bold },
  emptySub: { color: COLORS.text3, fontSize: FONTS.xs, textAlign: 'center' },
  fab: { position: 'absolute', bottom: 90, right: SPACING.lg, width: 50, height: 50, borderRadius: 25, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 5 },
  fabText: { color: '#000000', fontSize: 22, fontWeight: '600', marginTop: -2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: SPACING.xl },
  dialogSheet: { backgroundColor: COLORS.bg2, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border1, padding: SPACING.lg, gap: SPACING.md },
  modalTitle: { color: '#FFFFFF', fontSize: FONTS.base, fontWeight: FONTS.bold },
  modalInput: { backgroundColor: COLORS.bg3, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border1, paddingHorizontal: SPACING.md, paddingVertical: 10, color: '#FFFFFF', fontSize: FONTS.sm },
  fullSheet: { backgroundColor: COLORS.bg2, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border1, padding: SPACING.lg, position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 40 },
  sheetHandle: { width: 36, height: 4, borderRadius: RADIUS.full, backgroundColor: COLORS.border1, alignSelf: 'center', marginBottom: SPACING.md },
  title: { color: '#FFFFFF', fontSize: FONTS.xs, fontWeight: FONTS.black, letterSpacing: 1.2, marginBottom: SPACING.md },
  imgPicker: { height: 180, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: SPACING.md, backgroundColor: COLORS.bg3, borderWidth: 1, borderColor: COLORS.border1 },
  imgPreview: { width: '100%', height: '100%' },
  imgPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm },
  imgIcon: { fontSize: 32 },
  imgHint: { color: COLORS.text1, fontSize: FONTS.sm, textAlign: 'center' },
  textArea: { backgroundColor: COLORS.bg3, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border1, padding: SPACING.md, color: COLORS.text0, fontSize: FONTS.sm, minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.md },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
  cancelBtn: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: COLORS.bg4 },
  cancelText: { color: COLORS.text1, fontSize: FONTS.sm, fontWeight: FONTS.bold },
  confirmBtn: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: '#FFFFFF' },
  confirmText: { color: '#000000', fontSize: FONTS.sm, fontWeight: FONTS.black }
});