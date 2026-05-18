import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image,
  ScrollView, StyleSheet, Alert, Modal, Dimensions, Animated, Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function App() {
  const [currentTab, setCurrentTab] = useState('Tasks');
  const [tasks, setTasks] = useState([]);

  // Gamification States
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(1);

  // Undo Stack States
  const [undoItem, setUndoItem] = useState(null);
  const toastAnim = useRef(new Animated.Value(200)).current;
  const toastTimeoutRef = useRef(null);

  // Load App Data from Storage Matrix on Initialization
  useEffect(() => {
    loadAppData();
    verifyStreakContinuity();
  }, []);

  const loadAppData = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('@time_joy_tasks');
      const savedXp = await AsyncStorage.getItem('@dev_xp');
      const savedLevel = await AsyncStorage.getItem('@dev_level');

      if (savedTasks !== null) setTasks(JSON.parse(savedTasks));
      if (savedXp !== null) setXp(parseInt(savedXp, 10));
      if (savedLevel !== null) setLevel(parseInt(savedLevel, 10));
    } catch (error) {
      Alert.alert("Engine Offline", "Failed to retrieve user state vectors from disk storage.");
    }
  };

  const verifyStreakContinuity = async () => {
    try {
      const today = new Date().toDateString();
      const lastLogin = await AsyncStorage.getItem('@last_login');
      const savedStreak = await AsyncStorage.getItem('@dev_streak');

      if (lastLogin !== today) {
        const currentStreak = savedStreak ? parseInt(savedStreak, 10) : 0;
        let runningStreak = currentStreak;

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastLogin === yesterday.toDateString() || !lastLogin) {
          runningStreak += 1;
        } else {
          runningStreak = 1;
        }

        setStreak(runningStreak);
        await AsyncStorage.setItem('@dev_streak', runningStreak.toString());
        await AsyncStorage.setItem('@last_login', today);
        
        executeXpGain(50);
      } else if (savedStreak) {
        setStreak(parseInt(savedStreak, 10));
      }
    } catch (error) {
      console.log("Streak verification parameters skipped.");
    }
  };

  const saveTasksToDisk = async (newTasks) => {
    try {
      setTasks(newTasks);
      await AsyncStorage.setItem('@time_joy_tasks', JSON.stringify(newTasks));
    } catch (error) {
      Alert.alert("Write Protection", "Failed to commit layout update array to memory disk.");
    }
  };

  // Internal Time Engine for Active Foreground Alerts
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const currentDayName = weekdays[now.getDay()];

      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; 
      const currentClockTime = `${hours}:${minutes} ${ampm}`;

      tasks.forEach((task) => {
        if (
          task.day === currentDayName && 
          task.time === currentClockTime && 
          now.getSeconds() === 0
        ) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          Alert.alert(
            "⏰ ALARM EXECUTION",
            `Active Pipeline:\n✨ ${task.title} ✨`,
            [{ text: "Task Complete! ✅", style: "default", onPress: () => executeXpGain(25) }]
          );
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [tasks]);

  const executeXpGain = async (amount) => {
    let currentXp = xp + amount;
    let currentLevel = level;
    const targetXpThreshold = currentLevel * 100;

    if (currentXp >= targetXpThreshold) {
      currentXp -= targetXpThreshold;
      currentLevel += 1;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "LEVEL UP! 🚀", 
        `Architectural status upgraded to Level ${currentLevel}! Your engineering matrix is scaling.`
      );
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setXp(currentXp);
    setLevel(currentLevel);
    await AsyncStorage.setItem('@dev_xp', currentXp.toString());
    await AsyncStorage.setItem('@dev_level', currentLevel.toString());
  };

  const showUndoNotification = (item, type) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    
    toastAnim.setValue(200);
    setUndoItem({ ...item, type });

    Animated.timing(toastAnim, {
      toValue: 0,
      duration: 350,
      easing: Easing.out(Easing.back(1.2)),
      useNativeDriver: true
    }).start();

    toastTimeoutRef.current = setTimeout(() => {
      dismissUndoNotification();
    }, 4500);
  };

  const dismissUndoNotification = () => {
    Animated.timing(toastAnim, {
      toValue: 200,
      duration: 300,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true
    }).start(() => setUndoItem(null));
  };

  const executeUndoAction = () => {
    if (!undoItem) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (undoItem.type === 'TASK') {
      const restoredTaskList = [...tasks, undoItem.data];
      saveTasksToDisk(restoredTaskList);
    } else if (undoItem.type === 'DOCUMENT') {
      if (global.restoreDocumentHook) {
        global.restoreDocumentHook(undoItem.data);
      }
    }
    dismissUndoNotification();
  };

  const renderScreen = () => {
    switch (currentTab) {
      case 'Tasks':
        return <TaskScreen tasks={tasks} onSaveTasks={saveTasksToDisk} triggerXp={executeXpGain} triggerUndo={showUndoNotification} />;
      case 'Calendar':
        return <CalendarScreen tasks={tasks} onSaveTasks={saveTasksToDisk} triggerUndo={showUndoNotification} />;
      case 'Docs':
        return <DocsScreen triggerXp={executeXpGain} triggerUndo={showUndoNotification} dismissUndo={dismissUndoNotification} />;
      case 'Learn':
        return <LearningScreen />;
      default:
        return <TaskScreen tasks={tasks} onSaveTasks={saveTasksToDisk} triggerXp={executeXpGain} triggerUndo={showUndoNotification} />;
    }
  };

  const targetXpThreshold = level * 100;
  const progressRatio = Math.min((xp / targetXpThreshold) * 100, 100);

  return (
    <View style={styles.appContainer}>
      {/* GLOBAL HUD PROGRESSION HEADER */}
      <View style={styles.globalProgressionHeader}>
        <View style={styles.headerStatusRow}>
          <View>
            <Text style={styles.hudLevelLabel}>LEVEL {level}</Text>
            <Text style={styles.hudClassLabel}>System Architect</Text>
          </View>
          <View style={styles.streakStatusBadge}>
            <Text style={styles.streakTextLabel}>🔥 {streak} Days Streak</Text>
          </View>
        </View>
        <View style={styles.hudProgressBarTrack}>
          <View style={[styles.hudProgressBarFill, { width: `${progressRatio}%` }]} />
        </View>
        <View style={styles.hudMetaRow}>
          <Text style={styles.hudMetaText}>Progression Matrix</Text>
          <Text style={styles.hudMetaText}>{xp} / {targetXpThreshold} XP</Text>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {renderScreen()}
      </View>

      {/* FLOATING ACTION UNDO TOAST LAYER */}
      {undoItem && (
        <Animated.View 
          style={[styles.globalToastContainer, { transform: [{ translateY: toastAnim }] }]}
        >
          <View style={styles.toastInnerContent}>
            <Text style={styles.toastMessageText}>
              {undoItem.type === 'TASK' ? "Pipeline decoupled from cache." : "Document registry log removed."}
            </Text>
            <TouchableOpacity style={styles.toastUndoButton} onPress={executeUndoAction}>
              <Text style={styles.toastUndoText}>UNDO</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* MODERN SYSTEM SAFE INSTAGRAM TAB BAR */}
      <View style={styles.navBar}>
        {['Tasks', 'Calendar', 'Docs', 'Learn'].map((tab) => {
          const isActive = currentTab === tab;
          
          let iconName;
          if (tab === 'Tasks') {
            iconName = isActive ? 'checkmark-circle' : 'checkmark-circle-outline';
          } else if (tab === 'Calendar') {
            iconName = isActive ? 'calendar' : 'calendar-outline';
          } else if (tab === 'Docs') {
            iconName = isActive ? 'document-text' : 'document-text-outline';
          } else if (tab === 'Learn') {
            iconName = isActive ? 'bulb' : 'bulb-outline';
          }

          return (
            <TouchableOpacity
              key={tab}
              style={styles.navItem}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setCurrentTab(tab);
              }}
              activeOpacity={0.7}
            >
              <Ionicons 
                name={iconName} 
                size={24} 
                color={isActive ? '#83EEFF' : '#64748B'} 
              />
              <Text style={[
                styles.navText, 
                isActive ? styles.navTextActive : styles.navTextInactive
              ]}>
                {tab}
              </Text>
              <View style={[
                styles.navIndicatorLine, 
                isActive ? styles.navIndicatorLineActive : null
              ]} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

/* ==========================================================================
   1. TASKS DASHBOARD SCREEN
   ========================================================================== */
function TaskScreen({ tasks, onSaveTasks, triggerXp, triggerUndo }) {
  const [title, setTitle] = useState("");
  const [selectedHour, setSelectedHour] = useState("12:00");
  const [selectedPeriod, setSelectedPeriod] = useState("PM");
  const [selectedDay, setSelectedDay] = useState("Monday");

  const [hourModalVisible, setHourModalVisible] = useState(false);
  const [periodModalVisible, setPeriodModalVisible] = useState(false);
  const [dayModalVisible, setDayModalVisible] = useState(false);

  const timeSlots = [
    "12:00", "12:30", "1:00", "1:30", "2:00", "2:30", "3:00", "3:30", 
    "4:00", "4:30", "5:00", "5:30", "6:00", "6:30", "7:00", "7:30", 
    "8:00", "8:30", "9:00", "9:30", "10:00", "10:30", "11:00", "11:30"
  ];

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const handleAddTask = () => {
    if (!title.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Missing Parameters", "Please type a description label for your activity pipeline.");
      return;
    }
    
    const finalTime = `${selectedHour} ${selectedPeriod}`;
    const newTaskItem = {
      id: Date.now().toString(), 
      title: title.trim(),
      time: finalTime,
      day: selectedDay
    };

    const updatedTasks = [...tasks, newTaskItem];
    onSaveTasks(updatedTasks);
    setTitle("");
    triggerXp(15);
  };

  const handleDeleteTaskInstant = (taskItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const updatedTasks = tasks.filter(task => task.id !== taskItem.id);
    onSaveTasks(updatedTasks);
    triggerUndo(taskItem, 'TASK');
  };

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <ScrollView 
        contentContainerStyle={{ padding: 20, paddingTop: 20, paddingBottom: 145 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>Control Center 🚀</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Create Custom Matrix</Text>

          <TextInput
            placeholder="Pipeline Deployment (e.g., UI Architecture Layout)"
            placeholderTextColor="#64748B"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />

          <Text style={styles.subLabel}>Target Weekday:</Text>
          <TouchableOpacity style={[styles.selectorBox, { marginBottom: 16 }]} onPress={() => { Haptics.selectionAsync(); setDayModalVisible(true); }}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '500' }}>{selectedDay}</Text>
            <Text style={{ color: '#83EEFF', fontSize: 12 }}>▼</Text>
          </TouchableOpacity>

          <Text style={styles.subLabel}>Target Time:</Text>
          <View style={styles.dropdownRow}>
            <TouchableOpacity style={styles.selectorBox} onPress={() => { Haptics.selectionAsync(); setHourModalVisible(true); }}>
              <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{selectedHour}</Text>
              <Text style={{ color: '#83EEFF', fontSize: 12 }}>▼</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.selectorBox, { flex: 0.35 }]} onPress={() => { Haptics.selectionAsync(); setPeriodModalVisible(true); }}>
              <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{selectedPeriod}</Text>
              <Text style={{ color: '#83EEFF', fontSize: 12 }}>▼</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.actionButtonContainer} onPress={handleAddTask} activeOpacity={0.85}>
            <LinearGradient colors={['#83EEFF', '#38BDF8']} style={styles.actionGradientFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={{ color: '#020617', fontWeight: '900', fontSize: 16, letterSpacing: 0.5 }}>Commit to Memory</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Global Active Queue</Text>
        <Text style={styles.instructionalSubtext}>💡 Micro-action: Tap any element runtime frame to wipe it safely.</Text>

        {tasks.length === 0 ? (
          <Text style={styles.emptyText}>Zero tracking vectors initialized on storage tracks.</Text>
        ) : (
          tasks.map((item) => (
            <TouchableOpacity key={item.id} onPress={() => handleDeleteTaskInstant(item)} activeOpacity={0.75}>
              <View style={styles.taskElementCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskTitle}>{item.title}</Text>
                  <Text style={styles.taskTime}>⏰ {item.time}</Text>
                </View>
                <View style={styles.dayBadgeIndicator}>
                  <Text style={{ color: '#020617', fontWeight: '900', fontSize: 11 }}>{item.day.slice(0, 3).toUpperCase()}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* SELECTION OVERLAY MODALS */}
      <Modal visible={dayModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Target Day</Text>
            {daysOfWeek.map((day) => (
              <TouchableOpacity key={day} style={styles.modalItem} onPress={() => { setSelectedDay(day); setDayModalVisible(false); Haptics.selectionAsync(); }}>
                <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{day}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setDayModalVisible(false)}>
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={hourModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Time Interval</Text>
            <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
              {timeSlots.map((time) => (
                <TouchableOpacity key={time} style={styles.modalItem} onPress={() => { setSelectedHour(time); setHourModalVisible(false); Haptics.selectionAsync(); }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{time}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setHourModalVisible(false)}>
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={periodModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Period</Text>
            {["AM", "PM"].map((period) => (
              <TouchableOpacity key={period} style={styles.modalItem} onPress={() => { setSelectedPeriod(period); setPeriodModalVisible(false); Haptics.selectionAsync(); }}>
                <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{period}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setPeriodModalVisible(false)}>
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

/* ==========================================================================
   2. DYNAMIC INTEGRATED CALENDAR SCREEN
   ========================================================================== */
function CalendarScreen({ tasks, onSaveTasks, triggerUndo }) {
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = daysOfWeek[new Date().getDay()];
  const [activeFilteredDay, setActiveFilteredDay] = useState(currentDayName);

  const displayTasks = tasks.filter(t => t.day === activeFilteredDay);

  const handleRemoveItemDirectly = (taskItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const refinedList = tasks.filter(task => task.id !== taskItem.id);
    onSaveTasks(refinedList);
    triggerUndo(taskItem, 'TASK');
  };

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 20, paddingBottom: 145 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Time Horizon 📅</Text>
        
        <View style={styles.weekGrid}>
          {daysOfWeek.map((day, index) => {
            const isSelected = activeFilteredDay === day;
            const dayHasSchedules = tasks.some(t => t.day === day);

            return (
              <TouchableOpacity 
                key={index} 
                style={[styles.dateCard, isSelected && styles.dateCardActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveFilteredDay(day);
                }}
              >
                <Text style={{ color: isSelected ? '#020617' : '#64748B', fontSize: 11, fontWeight: '900' }}>
                  {day.slice(0, 3).toUpperCase()}
                </Text>
                {dayHasSchedules && (
                  <View style={[styles.dot, { backgroundColor: isSelected ? '#020617' : '#83EEFF' }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { marginTop: 30 }]}>Agenda: {activeFilteredDay}s</Text>

        {displayTasks.length === 0 ? (
          <Text style={styles.emptyText}>No schedules mapped inside this weekday registry framework.</Text>
        ) : (
          displayTasks.map((t) => (
            <TouchableOpacity key={t.id} onPress={() => handleRemoveItemDirectly(t)} activeOpacity={0.75}>
              <View style={styles.taskElementCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskTitle}>{t.title}</Text>
                  <Text style={styles.taskTime}>⏰ {t.time}</Text>
                </View>
                <View style={[styles.dayBadgeIndicator, { backgroundColor: '#1E293B' }]}>
                  <Text style={{ color: '#83EEFF', fontWeight: 'bold', fontSize: 11 }}>ACTIVE</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

/* ==========================================================================
   3. ENGINEERING JOURNAL & DOCUMENTATION SCREEN
   ========================================================================== */
function DocsScreen({ triggerXp, triggerUndo, dismissUndo }) {
  const [folders, setFolders] = useState(["School Projects", "Art & Layouts", "Code Implementations"]);
  const [activeFolder, setActiveFolder] = useState("School Projects");
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [newFolderName, setNewFolderName] = useState("");
  const [docDescription, setDocDescription] = useState("");
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [addDocModalVisible, setAddDocModalVisible] = useState(false);

  useEffect(() => {
    loadJournalData();
  }, []);

  useEffect(() => {
    global.restoreDocumentHook = (restoredDoc) => {
      const expandedList = [restoredDoc, ...documents];
      setDocuments(expandedList);
      saveJournalData(null, expandedList);
    };
    return () => { global.restoreDocumentHook = null; };
  }, [documents]);

  const loadJournalData = async () => {
    try {
      const storedFolders = await AsyncStorage.getItem('@journal_folders');
      const storedDocs = await AsyncStorage.getItem('@journal_docs');
      if (storedFolders !== null) setFolders(JSON.parse(storedFolders));
      if (storedDocs !== null) setDocuments(JSON.parse(storedDocs));
    } catch (e) {
      console.log("Journal cache miss parameters initial generation.");
    }
  };

  const saveJournalData = async (updatedFolders, updatedDocs) => {
    try {
      if (updatedFolders) await AsyncStorage.setItem('@journal_folders', JSON.stringify(updatedFolders));
      if (updatedDocs) await AsyncStorage.setItem('@journal_docs', JSON.stringify(updatedDocs));
    } catch (e) {
      Alert.alert("Matrix Failure", "Could not commit document schemas to system cluster storage.");
    }
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    if (folders.map(f => f.toLowerCase()).includes(newFolderName.trim().toLowerCase())) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Duplicate Node", "This subfolder matrix directory route already exists.");
      return;
    }
    const updated = [...folders, newFolderName.trim()];
    setFolders(updated);
    saveJournalData(updated, null);
    setNewFolderName("");
    setFolderModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const pickImageFile = async () => {
    const permissions = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissions.granted) {
      Alert.alert("Hardware Shield Active", "App requires media directory reading permissions to grab code artifacts.");
      return;
    }

    let searchResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!searchResult.canceled) {
      setSelectedImageUri(searchResult.assets[0].uri);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSaveDocument = () => {
    if (!docDescription.trim() || !selectedImageUri) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Missing Metadata", "Please provide an image snapshot attachment and descriptive documentation notation lines.");
      return;
    }

    const today = new Date();
    const formattedTimestamp = today.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const entryItem = {
      id: Date.now().toString(),
      folder: activeFolder,
      description: docDescription.trim(),
      imageUri: selectedImageUri,
      dateString: formattedTimestamp
    };

    const updatedDocs = [entryItem, ...documents];
    setDocuments(updatedDocs);
    saveJournalData(null, updatedDocs);

    setDocDescription("");
    setSelectedImageUri(null);
    setAddDocModalVisible(false);
    triggerXp(25);
  };

  const handleDeleteEntryInstant = (docItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const altered = documents.filter(doc => doc.id !== docItem.id);
    setDocuments(altered);
    saveJournalData(null, altered);
    triggerUndo(docItem, 'DOCUMENT');
  };

  const displayedFilteredDocuments = documents.filter(doc => {
    const folderMatch = doc.folder === activeFolder;
    const searchMatch = doc.description.toLowerCase().includes(searchQuery.toLowerCase());
    return folderMatch && searchMatch;
  });

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 5 }}>
        <Text style={styles.header}>Engineering Journal 📝</Text>
        
        <View style={styles.searchMatrixWrapperFrame}>
          <Text style={{ color: '#83EEFF', marginRight: 10, fontSize: 16 }}>🔍</Text>
          <TextInput
            placeholder="Search descriptions, tags (#Code, #STI)..."
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInputElementField}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Text style={{ color: '#64748B', fontWeight: 'bold', paddingHorizontal: 5 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginBottom: 15, marginTop: 5 }}>
          {folders.map((folder) => {
            const isSelected = activeFolder === folder;
            return (
              <TouchableOpacity 
                key={folder} 
                style={[styles.folderTab, isSelected && styles.folderTabActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveFolder(folder);
                  dismissUndo();
                }}
              >
                <Text style={{ color: isSelected ? '#020617' : '#94A3B8', fontWeight: 'bold', fontSize: 13 }}>
                  📁 {folder}
                </Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={styles.folderAddButton} onPress={() => { Haptics.selectionAsync(); setFolderModalVisible(true); }}>
            <Text style={{ color: '#83EEFF', fontWeight: 'bold', fontSize: 13 }}>+ Add Folder</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 145 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <Text style={styles.label}>{activeFolder} Logs</Text>
          <TouchableOpacity style={styles.addLogButton} onPress={() => { Haptics.selectionAsync(); setAddDocModalVisible(true); }}>
            <Text style={{ color: '#020617', fontWeight: 'bold', fontSize: 13 }}>+ Log Entry</Text>
          </TouchableOpacity>
        </View>

        {displayedFilteredDocuments.length === 0 ? (
          <Text style={styles.emptyText}>No data vectors matching parameters loaded inside this environment array map.</Text>
        ) : (
          displayedFilteredDocuments.map((item) => (
            <View key={item.id} style={styles.journalCardFrame}>
              <View style={styles.journalDateStampRow}>
                <Text style={styles.journalDateText}>📅 {item.dateString}</Text>
                <TouchableOpacity onPress={() => handleDeleteEntryInstant(item)} activeOpacity={0.6}>
                  <View style={styles.purgeBadgeWrapper}>
                    <Text style={{ color: '#EF4444', fontSize: 11, fontWeight: '900' }}>PURGE</Text>
                  </View>
                </TouchableOpacity>
              </View>
              <Image source={{ uri: item.imageUri }} style={styles.journalRenderedImage} resizeMode="cover" />
              <Text style={styles.journalDescriptionText}>{item.description}</Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* CREATE NEW FOLDER DIRECTORY MODAL */}
      <Modal visible={folderModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Directory Node</Text>
            <TextInput
              placeholder="Folder Category Name..."
              placeholderTextColor="#64748B"
              value={newFolderName}
              onChangeText={setNewFolderName}
              style={styles.input}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={[styles.modalCancelBtn, { backgroundColor: '#1E293B', flex: 0.45 }]} onPress={() => setFolderModalVisible(false)}>
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirmBtn, { flex: 0.45 }]} onPress={handleCreateFolder}>
                <Text style={{ color: '#020617', fontWeight: 'bold' }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* JOURNAL FILE REGISTRY WRITE MODAL */}
      <Modal visible={addDocModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>File Log Entry into: {activeFolder}</Text>
            
            <TouchableOpacity style={styles.imageSelectionWireframe} onPress={pickImageFile}>
              {selectedImageUri ? (
                <Image source={{ uri: selectedImageUri }} style={{ width: '100%', height: '100%', borderRadius: 8 }} />
              ) : (
                <Text style={{ color: '#83EEFF', fontSize: 14, textAlign: 'center', fontWeight: '500' }}>📸 Click here to attach screenshots/illustrations</Text>
              )}
            </TouchableOpacity>

            <TextInput
              placeholder="Notes/Observations description references (Include tags like #STI or #Code)..."
              placeholderTextColor="#64748B"
              multiline={true}
              numberOfLines={4}
              value={docDescription}
              onChangeText={setDocDescription}
              style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={[styles.modalCancelBtn, { backgroundColor: '#1E293B', flex: 0.45 }]} onPress={() => setAddDocModalVisible(false)}>
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirmBtn, { flex: 0.45 }]} onPress={handleSaveDocument}>
                <Text style={{ color: '#020617', fontWeight: 'bold' }}>Save Log</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
} 

/* ==========================================================================
   4. SELF-CONTAINED ACADEMY ENGINE
   ========================================================================== */
function LearningScreen() {
  const masterSyllabus = [
    {
      title: "🧠 1. Core Mindset (Daily Habit)",
      subtitle: "Before tools, this structural approach matters most",
      points: [
        "✨ Solve problems conceptually before looking at syntax.",
        "✨ Always trace variable state transformations step-by-step.",
        "✨ Build functional, raw prototypes before trying to design them.",
        "✨ Sticking points generate actual long-term memory retention."
      ]
    }
  ];

  const currentModule = masterSyllabus[0];

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 15, paddingTop: 20, paddingBottom: 145 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Developer Core 🧠</Text>
        <View style={styles.learnCard}>
          <Text style={styles.learnTopic}>{currentModule.title}</Text>
          <Text style={styles.learnConcept}>{currentModule.subtitle}</Text>
          <View style={styles.divider} />
          {currentModule.points.map((point, index) => (
            <Text key={index} style={styles.bulletPointText}>{point}</Text>
          ))}
        </View>
      </ScrollView>
    </LinearGradient>
  );
} 

/* ==========================================================================
   PRODUCTION SYSTEM STYLING MATRIX
   ========================================================================== */
const styles = StyleSheet.create({
  appContainer: { flex: 1, backgroundColor: '#000000' },
  globalProgressionHeader: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 15, backgroundColor: '#0B0F1A', borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  headerStatusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hudLevelLabel: { color: '#83EEFF', fontSize: 18, fontWeight: '900', letterSpacing: 0.5 },
  hudClassLabel: { color: '#64748B', fontSize: 12, fontWeight: '600' },
  streakStatusBadge: { backgroundColor: '#1E293B', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#334155' },
  streakTextLabel: { color: '#FFD700', fontWeight: '900', fontSize: 12 },
  hudProgressBarTrack: { height: 6, backgroundColor: '#1E293B', borderRadius: 3, marginTop: 12, overflow: 'hidden' },
  hudProgressBarFill: { height: '100%', backgroundColor: '#83EEFF', borderRadius: 3 },
  hudMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  hudMetaText: { color: '#64748B', fontSize: 11, fontWeight: '700' },

  globalToastContainer: {
    position: 'absolute',
    bottom: 105,          
    left: 15,
    right: 15,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 9999        
  },  
  toastInnerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toastMessageText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500', flex: 1 },
  toastUndoButton: { backgroundColor: '#83EEFF', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  toastUndoText: { color: '#020617', fontWeight: '900', fontSize: 12, letterSpacing: 0.5 },

  header: { fontSize: 24, fontWeight: '900', textAlign: 'center', color: '#FFFFFF', marginBottom: 20, letterSpacing: 0.5 },
  card: { backgroundColor: '#0B0F1A', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 25 },
  label: { color: '#83EEFF', fontSize: 16, fontWeight: '900', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  subLabel: { color: '#64748B', fontSize: 13, fontWeight: '700', marginBottom: 6, textTransform: 'uppercase' },
  input: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1E293B', padding: 14, borderRadius: 12, marginBottom: 16, color: '#FFFFFF', fontSize: 16 },
  dropdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  selectorBox: { flex: 0.6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#020617', borderWidth: 1, borderColor: '#1E293B', padding: 14, borderRadius: 12 },
  actionButtonContainer: { borderRadius: 12, overflow: 'hidden', marginTop: 5 },
  actionGradientFill: { padding: 15, alignItems: 'center' },
  taskElementCard: { backgroundColor: '#0B0F1A', padding: 16, borderRadius: 14, marginTop: 12, borderLeftWidth: 4, borderLeftColor: '#38BDF8', borderWidth: 1, borderColor: '#1E293B', flexDirection: 'row', alignItems: 'center' },
  taskTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  taskTime: { color: '#94A3B8', fontSize: 13, fontWeight: '600' },
  dayBadgeIndicator: { backgroundColor: '#83EEFF', paddingHorizontal: 11, paddingVertical: 6, borderRadius: 8, marginLeft: 10 },
  instructionalSubtext: { color: '#64748B', fontSize: 12, marginBottom: 5, fontStyle: 'italic' },
  emptyText: { color: '#64748B', textAlign: 'center', marginTop: 20, fontSize: 14, fontStyle: 'italic', lineHeight: 22 },
  
  searchMatrixWrapperFrame: { flexDirection: 'row', backgroundColor: '#0B0F1A', borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', borderWidth: 1, borderColor: '#1E293B', marginBottom: 15, height: 48 },
  searchInputElementField: { flex: 1, color: '#FFFFFF', fontSize: 15, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#0B0F1A', width: '100%', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#1E293B' },
  modalTitle: { color: '#83EEFF', fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1E293B', alignItems: 'center' },
  modalCancelBtn: { backgroundColor: '#1E293B', padding: 13, borderRadius: 10, alignItems: 'center', marginTop: 15, borderWidth: 1, borderColor: '#334155' },
  modalConfirmBtn: { backgroundColor: '#83EEFF', padding: 13, borderRadius: 10, alignItems: 'center', marginTop: 15 },
  
  weekGrid: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0B0F1A', padding: 10, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B' },
  dateCard: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 10, marginHorizontal: 2 },
  dateCardActive: { backgroundColor: '#83EEFF' },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  
  learnCard: { backgroundColor: '#0B0F1A', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  learnTopic: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  learnConcept: { fontSize: 14, color: '#83EEFF', fontWeight: '500', marginBottom: 12 },
  divider: { height: 1, backgroundColor: '#1E293B', marginBottom: 12 },
  bulletPointText: { color: '#94A3B8', fontSize: 14, lineHeight: 20, marginBottom: 6, paddingLeft: 2 },
  
  /* 📱 SYSTEM-SAFE HARDWARE-BALANCED INSTAGRAM TAB NAVIGATION */
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#090D1A', 
    borderTopWidth: 1,
    borderColor: '#1E293B',    
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 92,                // Generous vertical cushion prevents physical hardware collisions
    paddingTop: 10,
    paddingBottom: 26,         // Elevates interactive regions cleanly out of device gesture ranges
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
  },
  navText: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    letterSpacing: 0.3,
  },
  navTextActive: {
    color: '#83EEFF',
  },
  navTextInactive: {
    color: '#64748B',
  },
  navIndicatorLine: {
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'transparent',
    marginTop: 4,
  },
  navIndicatorLineActive: {
    backgroundColor: '#83EEFF',
  },

  folderTab: { backgroundColor: '#0B132B', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: '#1E293B', height: 40 },
  folderTabActive: { backgroundColor: '#83EEFF' },
  folderAddButton: { backgroundColor: '#020617', borderStyle: 'dashed', borderWidth: 1, borderColor: '#83EEFF', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, height: 40 },
  addLogButton: { backgroundColor: '#83EEFF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  journalCardFrame: { backgroundColor: '#0B0F1A', borderWidth: 1, borderColor: '#1E293B', borderRadius: 16, padding: 14, marginBottom: 16 },
  journalDateStampRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  journalDateText: { color: '#83EEFF', fontSize: 12, fontWeight: 'bold' },
  purgeBadgeWrapper: { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderWidth: 1, borderColor: '#EF4444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  journalRenderedImage: { width: '100%', height: Dimensions.get('window').width * 0.5, borderRadius: 12, backgroundColor: '#020617', marginBottom: 10 },
  journalDescriptionText: { color: '#E2E8F0', fontSize: 14, lineHeight: 22 },
  imageSelectionWireframe: { height: 160, borderStyle: 'dashed', borderWidth: 1, borderColor: '#83EEFF', backgroundColor: '#020617', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16, padding: 10 }
});