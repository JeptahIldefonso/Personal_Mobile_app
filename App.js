import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image,
  ScrollView, StyleSheet, Alert, Modal, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

export default function App() {
  const [currentTab, setCurrentTab] = useState('Tasks');
  const [tasks, setTasks] = useState([]);

  // Load tasks from phone storage disk immediately on startup
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const savedData = await AsyncStorage.getItem('@time_joy_tasks');
      if (savedData !== null) {
        setTasks(JSON.parse(savedData));
      }
    } catch (error) {
      Alert.alert("Storage Error", "Failed to load your schedules from disk.");
    }
  };

  const saveTasks = async (newTasks) => {
    try {
      setTasks(newTasks);
      await AsyncStorage.setItem('@time_joy_tasks', JSON.stringify(newTasks));
    } catch (error) {
      Alert.alert("Storage Error", "Failed to save your schedules to disk.");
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
          Alert.alert(
            "⏰ ALARM RUNNING",
            `Scheduled Event:\n✨ ${task.title} ✨`,
            [{ text: "Task Complete! ✅", style: "default" }]
          );
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [tasks]);

  const renderScreen = () => {
    switch (currentTab) {
      case 'Tasks':
        return <TaskScreen tasks={tasks} onSaveTasks={saveTasks} />;
      case 'Calendar':
        return <CalendarScreen tasks={tasks} onSaveTasks={saveTasks} />;
      case 'Docs':
        return <DocsScreen />;
      case 'Learn':
        return <LearningScreen />;
      default:
        return <TaskScreen tasks={tasks} onSaveTasks={saveTasks} />;
    }
  };

  return (
    <View style={styles.appContainer}>
      <View style={{ flex: 1 }}>
        {renderScreen()}
      </View>

      {/* FIXED NAV BAR CONTAINER */}
      <View style={styles.navBar}>
        {['Tasks', 'Calendar', 'Docs', 'Learn'].map((tab) => {
          const isActive = currentTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={styles.navItem}
              onPress={() => setCurrentTab(tab)}
            >
              <Text style={[
                styles.navText, 
                isActive ? styles.navTextActive : styles.navTextInactive
              ]}>
                {tab}
              </Text>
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
function TaskScreen({ tasks, onSaveTasks }) {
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
      Alert.alert("Missing Name", "Please type a name for your activity.");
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
    Alert.alert("Success! 🎉", `Armed schedule for every ${selectedDay} at ${finalTime}`);
  };

  const handleDeleteTask = (id) => {
    Alert.alert(
      "Remove Schedule",
      "Are you sure you want to delete this activity?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: () => {
            const updatedTasks = tasks.filter(task => task.id !== id);
            onSaveTasks(updatedTasks);
          }
        }
      ]
    );
  };

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <ScrollView 
        contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>Control Center 🚀</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Create Custom Matrix</Text>

          <TextInput
            placeholder="Activity Description (e.g., UI Architecture Layout)"
            placeholderTextColor="#94A3B8"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />

          <Text style={styles.subLabel}>Target Weekday:</Text>
          <TouchableOpacity style={[styles.selectorBox, { marginBottom: 16 }]} onPress={() => setDayModalVisible(true)}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '500' }}>{selectedDay}</Text>
            <Text style={{ color: '#83EEFF', fontSize: 12 }}>▼</Text>
          </TouchableOpacity>

          <Text style={styles.subLabel}>Target Time:</Text>
          <View style={styles.dropdownRow}>
            <TouchableOpacity style={styles.selectorBox} onPress={() => setHourModalVisible(true)}>
              <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{selectedHour}</Text>
              <Text style={{ color: '#83EEFF', fontSize: 12 }}>▼</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.selectorBox, { flex: 0.35 }]} onPress={() => setPeriodModalVisible(true)}>
              <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{selectedPeriod}</Text>
              <Text style={{ color: '#83EEFF', fontSize: 12 }}>▼</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleAddTask}>
            <Text style={{ color: '#020617', fontWeight: 'bold', fontSize: 16 }}>Commit to Memory</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Global Active Queue</Text>
        <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 10 }}>💡 Tip: Tap any task card to delete it securely.</Text>

        {tasks.length === 0 ? (
          <Text style={styles.emptyText}>No records stored on disk.</Text>
        ) : (
          tasks.map((item) => (
            <TouchableOpacity key={item.id} onPress={() => handleDeleteTask(item.id)} activeOpacity={0.8}>
              <View style={styles.task}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskTitle}>{item.title}</Text>
                  <Text style={styles.taskTime}>{item.time}</Text>
                </View>
                <View style={styles.dayBadgeIndicator}>
                  <Text style={{ color: '#020617', fontWeight: 'bold', fontSize: 11 }}>{item.day.slice(0, 3).toUpperCase()}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* MODAL SYSTEM */}
      <Modal visible={dayModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Target Day</Text>
            {daysOfWeek.map((day) => (
              <TouchableOpacity key={day} style={styles.modalItem} onPress={() => { setSelectedDay(day); setDayModalVisible(false); }}>
                <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{day}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setDayModalVisible(false)}>
              <Text style={{ color: '#020617', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={hourModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Time Interval</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {timeSlots.map((time) => (
                <TouchableOpacity key={time} style={styles.modalItem} onPress={() => { setSelectedHour(time); setHourModalVisible(false); }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{time}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setHourModalVisible(false)}>
              <Text style={{ color: '#020617', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={periodModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Period</Text>
            {["AM", "PM"].map((period) => (
              <TouchableOpacity key={period} style={styles.modalItem} onPress={() => { setSelectedPeriod(period); setPeriodModalVisible(false); }}>
                <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{period}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setPeriodModalVisible(false)}>
              <Text style={{ color: '#020617', fontWeight: 'bold' }}>Cancel</Text>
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
function CalendarScreen({ tasks, onSaveTasks }) {
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = daysOfWeek[new Date().getDay()];
  const [activeFilteredDay, setActiveFilteredDay] = useState(currentDayName);

  const displayTasks = tasks.filter(t => t.day === activeFilteredDay);

  const handleRemoveItemDirectly = (id) => {
    Alert.alert("Remove Event", "Delete this item from your timeline?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Remove", 
        style: "destructive", 
        onPress: () => {
          const refinedList = tasks.filter(task => task.id !== id);
          onSaveTasks(refinedList);
        }
      }
    ]);
  };

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 100 }}>
        <Text style={styles.header}>Time Horizon 📅</Text>
        
        <View style={styles.weekGrid}>
          {daysOfWeek.map((day, index) => {
            const isSelected = activeFilteredDay === day;
            const dayHasSchedules = tasks.some(t => t.day === day);

            return (
              <TouchableOpacity 
                key={index} 
                style={[styles.dateCard, isSelected && styles.dateCardActive]}
                onPress={() => setActiveFilteredDay(day)}
              >
                <Text style={{ color: isSelected ? '#020617' : '#64748B', fontSize: 11, fontWeight: 'bold' }}>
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
          <Text style={styles.emptyText}>No schedules set for {activeFilteredDay}.</Text>
        ) : (
          displayTasks.map((t) => (
            <TouchableOpacity key={t.id} onPress={() => handleRemoveItemDirectly(t.id)}>
              <View style={styles.task}>
                <Text style={styles.taskTitle}>{t.title}</Text>
                <Text style={styles.taskTime}>{t.time}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

/* ==========================================================================
   3. ENGINEERING JOURNAL & DOCUMENTATION SCREEN (UPGRADED)
   ========================================================================== */
function DocsScreen() {
  const [folders, setFolders] = useState(["School Projects", "Art & Layouts", "Code Implementations"]);
  const [activeFolder, setActiveFolder] = useState("School Projects");
  const [documents, setDocuments] = useState([]);
  
  // Creation States
  const [newFolderName, setNewFolderName] = useState("");
  const [docDescription, setDocDescription] = useState("");
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  
  // Modal controllers
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [addDocModalVisible, setAddDocModalVisible] = useState(false);

  useEffect(() => {
    loadJournalData();
  }, []);

  const loadJournalData = async () => {
    try {
      const storedFolders = await AsyncStorage.getItem('@journal_folders');
      const storedDocs = await AsyncStorage.getItem('@journal_docs');
      if (storedFolders !== null) setFolders(JSON.parse(storedFolders));
      if (storedDocs !== null) setDocuments(JSON.parse(storedDocs));
    } catch (e) {
      Alert.alert("Error", "Could not restore log configurations from memory.");
    }
  };

  const saveJournalData = async (updatedFolders, updatedDocs) => {
    try {
      if (updatedFolders) await AsyncStorage.setItem('@journal_folders', JSON.stringify(updatedFolders));
      if (updatedDocs) await AsyncStorage.setItem('@journal_docs', JSON.stringify(updatedDocs));
    } catch (e) {
      Alert.alert("Storage Failure", "Could not commit document logs to memory disk.");
    }
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    if (folders.map(f => f.toLowerCase()).includes(newFolderName.trim().toLowerCase())) {
      Alert.alert("Duplicate Name", "This folder matrix group already exists.");
      return;
    }
    const updated = [...folders, newFolderName.trim()];
    setFolders(updated);
    saveJournalData(updated, null);
    setNewFolderName("");
    setFolderModalVisible(false);
  };

  const pickImageFile = async () => {
    const permissions = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissions.granted) {
      Alert.alert("Permission Denied", "App requires library storage verification parameters.");
      return;
    }

    let searchResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!searchResult.canceled) {
      setSelectedImageUri(searchResult.assets[0].uri);
    }
  };

  const handleSaveDocument = () => {
    if (!docDescription.trim() || !selectedImageUri) {
      Alert.alert("Missing Parameters", "Please choose an illustration link and enter notes description.");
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

    // Reset Forms
    setDocDescription("");
    setSelectedImageUri(null);
    setAddDocModalVisible(false);
    Alert.alert("Saved! 📝", `Logged entry directly into context array: ${activeFolder}`);
  };

  const handleDeleteEntry = (id) => {
    Alert.alert("Purge Entry", "Permanently clear this entry row from your device disk storage?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const altered = documents.filter(doc => doc.id !== id);
          setDocuments(altered);
          saveJournalData(null, altered);
        }
      }
    ]);
  };

  const visibleDocs = documents.filter(d => d.folder === activeFolder);

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 5 }}>
        <Text style={styles.header}>Engineering Journal 📝</Text>
        
        {/* HORIZONTAL FOLDER DIRECTORIES GRID */}
        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
          {folders.map((folder) => {
            const isSelected = activeFolder === folder;
            return (
              <TouchableOpacity 
                key={folder} 
                style={[styles.folderTab, isSelected && styles.folderTabActive]}
                onPress={() => setActiveFolder(folder)}
              >
                <Text style={{ color: isSelected ? '#020617' : '#94A3B8', fontWeight: 'bold', fontSize: 13 }}>
                  📁 {folder}
                </Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={styles.folderAddButton} onPress={() => setFolderModalVisible(true)}>
            <Text style={{ color: '#83EEFF', fontWeight: 'bold', fontSize: 13 }}>+ Add Folder</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* RENDER ENTRIES BODY DISPLAY */}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <Text style={styles.label}>{activeFolder} Logs</Text>
          <TouchableOpacity style={styles.addLogButton} onPress={() => setAddDocModalVisible(true)}>
            <Text style={{ color: '#020617', fontWeight: 'bold', fontSize: 13 }}>+ Log Entry</Text>
          </TouchableOpacity>
        </View>

        {visibleDocs.length === 0 ? (
          <Text style={styles.emptyText}>No documentation assets verified inside this folder directory map yet.</Text>
        ) : (
          visibleDocs.map((item) => (
            <View key={item.id} style={styles.journalCardFrame}>
              <View style={styles.journalDateStampRow}>
                <Text style={styles.journalDateText}>📅 {item.dateString}</Text>
                <TouchableOpacity onPress={() => handleDeleteEntry(item.id)}>
                  <Text style={{ color: '#EF4444', fontSize: 12, fontWeight: 'bold' }}>Delete</Text>
                </TouchableOpacity>
              </View>
              <Image source={{ uri: item.imageUri }} style={styles.journalRenderedImage} resizeMode="cover" />
              <Text style={styles.journalDescriptionText}>{item.description}</Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* CREATE NEW FOLDER DIRECTORY CONTAINER MODAL */}
      <Modal visible={folderModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Directory Node</Text>
            <TextInput
              placeholder="Folder Category Name..."
              placeholderTextColor="#94A3B8"
              value={newFolderName}
              onChangeText={setNewFolderName}
              style={styles.input}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={[styles.closeBtn, { backgroundColor: '#1E293B', flex: 0.45 }]} onPress={() => setFolderModalVisible(false)}>
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.closeBtn, { flex: 0.45 }]} onPress={handleCreateFolder}>
                <Text style={{ color: '#020617', fontWeight: 'bold' }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* IMAGE UPLOAD / TEXT ARCHIVE INTEGRATION DIALOG MODAL */}
      <Modal visible={addDocModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>File Log Entry into: {activeFolder}</Text>
            
            {/* Image Preview Window Block */}
            <TouchableOpacity style={styles.imageSelectionWireframe} onPress={pickImageFile}>
              {selectedImageUri ? (
                <Image source={{ uri: selectedImageUri }} style={{ width: '100%', height: '100%', borderRadius: 8 }} />
              ) : (
                <Text style={{ color: '#83EEFF', fontSize: 14, textAlign: 'center' }}>📸 Click here to attach screenshots/illustrations</Text>
              )}
            </TouchableOpacity>

            <TextInput
              placeholder="Notes/Observations description references..."
              placeholderTextColor="#94A3B8"
              multiline={true}
              numberOfLines={4}
              value={docDescription}
              onChangeText={setDocDescription}
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={[styles.closeBtn, { backgroundColor: '#1E293B', flex: 0.45 }]} onPress={() => setAddDocModalVisible(false)}>
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.closeBtn, { flex: 0.45 }]} onPress={handleSaveDocument}>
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
   4. SELF-CONTAINED TEXTBOOK & OFFLINE ENGINE (COMPLETE SYLLABUS)
   ========================================================================== */
function LearningScreen() {
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);

  const masterSyllabus = [
    {
      title: "🧠 1. Core Mindset (Daily Habit)",
      subtitle: "Before tools, this structural approach matters most",
      points: [
        "✨ Solve problems conceptually before looking at syntax.",
        "✨ Always trace variable state transformations step-by-step.",
        "✨ Build functional, raw prototypes before trying to design them.",
        "✨ Sticking points generate actual long-term memory retention."
      ],
      theory:
`📚 COMPUTATIONAL CORE & THE ARCHITECTURE OF CODE

1. What is Programming fundamentally?
At its base layer, programming is translating human logic models into unambiguous, chronological execution sequences that a central processing unit (CPU) can calculate. A computer cannot interpret ambiguous thoughts; it acts like a rigid calculator that manipulates states step-by-step.

Example Case: Character Jumps
If you write 'make character jump', the machine fails. You must divide it into independent variables:
• Input check: Is the spacebar register active?
• Upward impulse vector: Modify the vertical velocity coordinate positively.
• Environmental simulation: Subtract a gravity variable value from the velocity on every frame render loop until the boundary check confirms ground contact.

2. The Immutable System Pattern: Input → Process → Output
Every software routine behaves exactly like a function processing variables:
• Input: Raw external variables (sensor reads, database lists, tap coordinates).
• Process: Mathematical evaluation, arrays looping, conditional sorting.
• Output: Modified application states, screen pixels redrawn, database entries saved.

Example Map: Sorting an Array
Input data: [3, 7, 2]
Process layer: Compare index [0] to index [1]. Keep the maximum. Compare against index [2].
Output data: 7`,
      examples:
`💡 PARADIGM ALGORITHM IMPLEMENTATIONS

1. Mechanics for scanning an Array to extract a maximum value:
let numbersArray = [12, 45, 2, 68, 19];
let maximumValue = numbersArray[0]; // Assume first number is largest

for (let i = 1; i < numbersArray.length; i++) {
  // If the current element index is larger, overwrite our tracking variable
  if (numbersArray[i] > maximumValue) {
    maximumValue = numbersArray[i];
  }
}
// Result state: maximumValue now safely holds 68

2. Game physics translation tracking:
let verticalVelocity = 0;
let gravityConstant = 0.5;
let isGrounded = false;

function applyPhysicsLoop() {
  if (!isGrounded) {
    verticalVelocity -= gravityConstant; // Pull down constantly over time
  }
}`,
      plan:
`⏰ REPRODUCIBLE HABIT BLOCK (1-2 HOURS DAILY)

• Phase 1 (30 Mins): Isolate 1 mechanical concept. Read it and sketch out its structural execution steps manually on a notepad.
• Phase 2 (30 Mins): Open your IDE workspace. Type out the example logic completely manually. Do not copy-paste. Alter the variable values to test edge cases.
• Phase 3 (30 Mins): Create a micro functional expansion. If an example tracks a high score, add code to reset it.
• Phase 4 (Weekly): Build a self-contained app tool. Keep layouts basic. Focus 100% on logical completeness.`,
      tip: "Confusion indicates that your brain is actively reorganizing information. True developers lean into that friction."
    },
    {
      title: "💻 2. Programming Fundamentals",
      subtitle: "The primary structural pillars of software development",
      points: [
        "📦 Variables & Static/Dynamic Data Types",
        "🚦 Conditionals (Evaluation branch controls)",
        "🔄 Iteration Loops (for, while array scanners)",
        "🧱 Functions (Encapsulated execution units)",
        "📚 Arrays & Lists (Sequential linear containers)",
        "🐛 Debugging (Analyzing stack traces)"
      ],
      theory:
`📚 MECHANICS OF DATA TYPE DECLARATIONS AND LOGIC PIPELINES

1. Variables: Addresses in Random Access Memory (RAM)
Variables act as custom pointers referencing temporary values saved on your system's memory chip.
• let / var: Allows data values to be overwritten during code operation runtime execution.
• const: Creates an unchangeable reference block. The system blocks runtime re-assignment to safeguard crucial core arrays.

Data Type Core Classifications:
• Integer/Float: Pure numeric values used for coordinates, math engines, or timers (e.g., 5, -12, 0.045).
• String: Raw character text lines enclosed in quotation blocks (e.g., "Developer").
• Boolean: True/False binary flags. Used to handle app switches, levels, and toggles.

2. Conditionals: Execution Branch Splitting
Branching uses standard evaluation logic rules. The engine evaluates whatever is inside the parenthesis down to a Boolean true or false state, then skips or handles blocks accordingly.

3. Loops: High-Frequency Data Processing Loops
• 'for' loops: Used when you know exactly how many times a code routine should repeat (e.g., iterating through an array of a known length).
• 'while' loops: Continues running infinitely *until* its conditional clause switches to false. Essential for persistent systems or game updates.`,
      examples:
`💡 STANDARD PARADIGM ARCHITECTURE EXAMPLES

// Variable state tracking manipulation
let currentXP = 450;
const xpLevelCap = 1000;

// Conditional verification pattern
let playerHealth = 80;
let shieldsActive = true;

if (playerHealth < 50 && !shieldsActive) {
  triggerWarningSiren();
} else if (playerHealth < 50 && shieldsActive) {
  absorbDamageViaShields();
} else {
  maintainNormalFlightSystems();
}

// Reusable mathematical processing functions
function calculateRemainingBalance(totalCost, userBalance) {
  let remaining = userBalance - totalCost;
  return remaining; // Passes the calculated value back to the main routine
}`,
      plan:
`🚀 TECHNOLOGY SELECTION & PRACTICE MATRIX

Target Languages Roadmap:
1. Python: Best for learning pure programmatic logic structures without complex syntax rules.
2. JavaScript: The language of web applications, mobile frameworks (React Native), and online backends.
3. C#: The staple language for professional game engines like Unity.

Execution Challenge: Write a script that checks an index pool of items and alerts if a count drops below 3.`,
      tip: "Syntax rules vary across different languages, but the core execution logic always stays the same."
    },
    {
      title: "🧮 3. Logic & Problem Solving",
      subtitle: "This algorithmic layer separates code typists from real developers",
      points: [
        "🛠️ Algorithm Blueprinting",
        "📊 Logical Flowcharts & Graphing Paths",
        "📝 Pseudocode Modeling",
        "🧩 Pattern Discovery"
      ],
      theory:
`📚 ALGORITHMIC DESIGN AND STRUCTURAL PSEUDOCODE ARCHITECTURES

An algorithm is a finite, step-by-step set of unambiguous operations written to solve a computational problem. Before writing syntax for an app or a game engine, you must map out the pure mathematical steps required to handle your data.

How to Construct Clean Pseudocode:
Pseudocode is standard human English written in a structured programming format. It allows you to sort out complex problems without getting distracted by missing semicolons or braces.

Systemic Analysis Example Case: Find the Largest Value in an Array Pool
1. Create a tracking box. Put the first value from your array inside it.
2. Step through the remaining list items one by one.
3. Compare the item you are currently holding against the item inside your tracking box.
4. IF the item you are holding is larger, throw away the old value in the box and replace it with the current item.
5. Repeat until you hit the end of the list. The value left in your box is your absolute maximum.`,
      examples:
`💡 REPRESENTATIVE ALGORITHM PSEUDOCODE AND DESIGN SCHEMATICS

// Formal Pseudocode Layout:
SET arrayData = [14, 2, 99, 31, 8]
SET maxBox = arrayData[0] // Set maxBox to 14 initially

FOR EACH element inside arrayData STARTING AT INDEX 1:
  IF element IS GREATER THAN maxBox THEN:
    SET maxBox = element
  ENDIF
ENDFOR

PRINT maxBox // The console safely outputs 99

// String Processing Logic: Reverse an input word ("cat" -> "tac")
SET originalWord = "cat"
SET reversedResult = ""
SET counter = length of originalWord minus 1 // Index position 2

WHILE counter IS GREATER THAN OR EQUAL TO 0:
  APPEND originalWord[counter] TO reversedResult
  DECREMENT counter BY 1
ENDWHILE`,
      plan:
`🎯 DAILY LOGICAL REASONING WORKLOAD

Practice Step: Choose 1 everyday computational problem each morning. 
1. Sit down with an empty piece of paper.
2. Draw out the processing flowchart using blocks and arrow directions.
3. Convert those blocks into a few lines of clean pseudocode.
4. Open your app environment and convert that pseudocode directly into JavaScript code.`,
      tip: "One hour spent mapping out logic on paper can save you three days of stressful debugging on your computer."
    },
    {
      title: "🧱 4. Data Structures",
      subtitle: "How computer memory stores and optimizes data sets",
      points: [
        "🗂️ Sequential Arrays (Contiguous layout registers)",
        "🥞 Stacks (LIFO: Last-In, First-Out mechanisms)",
        "🚶 Queues (FIFO: First-In, First-Out processing lines)",
        "📖 Key-Value Maps / Dictionaries (Instant lookups)"
      ],
      theory:
`📚 DATA ARRANGEMENT LAYERS & COMPLEXITY MANAGEMENT

Data structures are specific formats used to organize, store, and manipulate variables inside a computer's memory. Choosing the right structure can make your code run lightning fast; choosing the wrong one can cause your app or game engine to lag heavily.

• Arrays: Continuous blocks of hardware memory slots. Every item sits in a fixed position index (starting at 0). Excellent for lightning-fast retrievals if you know the exact location number, but resizing them requires your system to completely reallocate memory.

• Stacks (LIFO - Last In, First Out): Think of a stack of dinner plates. You add new plates to the very top, and you can only remove plates from the top. Essential for handling action histories, text editors, and tracking navigation screens.

• Queues (FIFO - First In, First Out): Think of a line at a supermarket register. The first person to step into line is the first person served. Crucial for handling printer requests, downloading game textures sequentially, or processing multiplayer network data packets.

• Key-Value Maps (Dictionaries): Stores data using descriptive word pairs rather than positional indices (e.g., 'playerName' -> 'User'). This allows you to instantly search for and load items without looping through a long list.`,
      examples:
`💡 DATA CONTEXT APPLICATIONS

// JavaScript implementation of a Stack history array tracker
let applicationActionHistory = [];

function registerUserAction(screenVisited) {
  applicationActionHistory.push(screenVisited); // Appends an item to the top of the stack
}

function handleBackButtonTrigger() {
  if (applicationActionHistory.length > 0) {
    let lastVisitedLocation = applicationActionHistory.pop(); // Removes the top item instantly
    navigateToScreen(lastVisitedLocation);
  }
}

// JavaScript Dictionary/Map inventory structure representation
let enemyDataRegistry = {
  "E01_Goblin": { hp: 50, speed: 4, damage: 10 },
  "E02_Dragon": { hp: 5000, speed: 12, damage: 250 }
};

// Loading sub-attributes instantly using descriptive keys:
let currentTargetStats = enemyDataRegistry["E01_Goblin"];
console.log(currentTargetStats.hp); // Prints 50 directly`,
      plan:
`💡 PRODUCTION IMPLEMENTATION METHODOLOGY

Incorporate these structures into your scheduling tracker app:
• Tasks state: Currently a dynamic Array list layer.
• Expansion Challenge: Map out a system where deleted items are pushed to a secondary 'Undo Stack' array, allowing users to restore accidentally removed items.`,
      tip: "Choose structure based on problem parameters."
    },
    {
      title: "🎮 5. Game Development Basics",
      subtitle: "The mechanics of rendering interactive real-time worlds",
      points: [
        "🔄 The Persistent Game Loop Engine",
        "🕹️ Hardware Peripheral Input Polling",
        "💥 Axis-Aligned Collision Intersections",
        "🏃 Vector Physics and Acceleration Simulators",
        "🧠 Finite Game Engine State Machines"
      ],
      theory:
`📚 THE COMPILATION PARAMETERS OF SIMULATION ENGINES

Unlike standard data tracker apps that sit idle until you tap the screen, a video game engine runs on a continuous rendering loop. If that loop pauses for even a fraction of a second, the game lags, and the framerate drops.

The Core Game Loop Architecture Parts:
1. Input Layer: Polls the device hardware to see if a key is pressed, mouse coordinates moved, or a mobile screen tapped.
2. Update Layer: Calculates the game logic. Updates physics vectors, adjusts enemy pathfinding positions, checks if timers have run down, and evaluates object health.
3. Render Layer: Clears the old screen image completely and draws the updated shapes, textures, models, and light reflections onto the screen. This cycle repeats 60+ times a second.

Collision Detection Basics (Bounding Box Axis-Alignment):
To check if a player character hits an obstacle, the engine calculates whether the bounding box boundary edges cross over each other:
• BoxA Right Edge > BoxB Left Edge AND BoxA Left Edge < BoxB Right Edge AND BoxA Top Edge > BoxB Bottom Edge AND BoxA Bottom Edge < BoxB Top Edge.`,
      examples:
`💡 PSEUDO-GAME LOOP AND PHYSICS VELOCITY PATTERNS

// Engine Loop simulation logic block
let isGameRunning = true;
let scoreRegister = 0;

function coreLoopEngineExecution() {
  if (!isGameRunning) return;

  processPlayerInputs();
  updateWorldPhysics();
  drawGraphicsToScreen();

  // Requests the browser or OS to run this function again on the next monitor frame refresh
  requestAnimationFrame(coreLoopEngineExecution);
}

// Vector impulse tracking for jumps
let positionalY = 0;
let upwardVelocityY = 0;
const gravityForce = -0.8;

function triggerPlayerJumpInput() {
  if (positionalY === 0) { // Verify the character is resting safely on the floor boundary
    upwardVelocityY = 15; // Provide an instantaneous positive vertical velocity boost
  }
}

function updateWorldPhysics() {
  positionalY += upwardVelocityY; // Move character position by the current velocity value
  
  if (positionalY > 0) {
    upwardVelocityY += gravityForce; // Pull down continuously if airborne
  } else {
    positionalY = 0; // Lock position to the ground line register
    upwardVelocityY = 0;
  }
}`,
      plan:
`🕹️ PRODUCTION ENGINE STEP-BY-STEP LANDMARKS

Target Platforms Overview:
• Unity Engine: Industry staple tool. Uses C#, has a massive asset library, and handles complex mobile deployments smoothly.
• Godot Engine: Incredibly lightweight and completely open-source. Perfect for indie game developers. Uses a Python-like language called GDScript.

Learning Milestone Steps:
1. Render an isolated solid square on screen.
2. Connect keyboard keys to move that square left and right.
3. Add a simple jump mechanic using vector physics variables.
4. Spawn an obstacle block that ends the game loop if an intersection collision is detected.`,
      tip: "Start with a square, not a full game footprint."
    },
    {
      title: "🧑‍💻 6. Software Development Basics",
      subtitle: "Professional workflows used by enterprise production teams",
      points: [
        "🐙 Git Repositories & Collaboration Trees",
        "📂 Scalable Architectural File Formats",
        "🔍 Conditional Runtime Breakpoints",
        "🧩 Object-Oriented Programming Patterns (OOP)"
      ],
      theory:
`📚 CODE MANIPULATION CONTROL AND CLASS PATTERNS

To work on real production software teams or publish large games, you need to use professional version control workflows and design patterns. This keeps your project organized and prevents breaking changes from ruining weeks of hard work.

1. Git & Version Control Pipelines:
Git tracks code changes chronologically using discrete commits. If you add a new physics routine that breaks your whole app, Git acts like a time machine, allowing you to seamlessly roll back the entire codebase to your last stable save.
• Branching: Allows you to isolate experimental features inside a side path while keeping your primary production branch completely safe.

2. Object-Oriented Programming (OOP) Blueprinting:
Instead of creating dozens of floating variables for every single item in your code, you create a Class. A Class acts as a master blueprint used to instantiate individual independent data objects.
The Core Concepts of OOP:
• Inheritance: You write a generic base class called 'Enemy'. You can then derive specific sub-classes like 'Zombie' or 'Archer' that automatically inherit all the base parameters (like health and damage routines) without needing to rewrite those systems from scratch.`,
      examples:
`💡 GIT TERMINAL SEQUENCES AND OOP BLUEPRINT SCRIPTS

// Essential Terminal Commands for Git Version Control:
// 1. Initialize a new local Git repository tracking index
git init
// 2. Take a snapshot of all modified asset files in the directory
git add .
// 3. Lock that snapshot into history with a descriptive save note
git commit -m "Integrated persistent AsyncStorage saving to the main task tracker"
// 4. Push your local codebase safely to your cloud backup on GitHub
git push origin main

// Object-Oriented Class Design Pattern in JavaScript:
class GameObjectEntity {
  constructor(name, health, attackPower) {
    this.name = name;
    this.health = health;
    this.attackPower = attackPower;
  }

  receiveDamage(incomingValue) {
    this.health -= incomingValue;
    console.log(\`\${this.name} health dropped to \${this.health}\`);
  }
}

// Instantiate distinct entities using the single blueprint
const firstPlayerInstance = new GameObjectEntity("Warrior J", 100, 15);
const enemyOrcInstance = new GameObjectEntity("Cave Orc", 60, 8);

// Trigger method behaviors cleanly
enemyOrcInstance.receiveDamage(firstPlayerInstance.attackPower);`,
      plan:
`🛠️ DEPLOYMENT & TESTING MILESTONES

1. Create a personal account on GitHub.
2. Push your current project code directly up into a public repository.
3. Try making edits in a secondary experimental branch, testing the updates, and safely merging them back into your main branch.`,
      tip: "Clean code layout equals simpler debugging routes later."
    },
    {
      title: "🧪 7. Weekly Projects",
      subtitle: "Bridging the gap between theory and functional design",
      points: [
        "📱 Numeric Calculator Arrays",
        "📂 Automated Storage Directory Sorting Tools",
        "🕹️ Vector Collision Jumping Cubes",
        "❓ Conditional Logic Trivia Systems"
      ],
      theory:
`📚 REPETITIVE BUILD SYSTEM AND PRACTICAL TROUBLESHOOTING

Reading code books teaches your brain how syntax works, but building real apps from scratch teaches your brain how to think like an engineer. When you start a fresh app with a blank file, you learn how to handle architecture decisions and debug unexpected runtime bugs.

Crucial Skills Taught by Building Projects:
• Error Resolution: Learning how to read stack traces, isolate broken functions, and patch edge cases where invalid user input could crash the app.
• Code Organization: Deciding how to cleanly separate your business logic routines from your presentation views.
• Project Completion Mindset: Fighting through structural roadblocks to ship a finished, working application rather than abandoning half-written concepts.`,
      examples:
`💡 HIGH-VALUE MINI PROJECT ARCHITECTURE COMPILATION

1. Logic Core Blueprint for a Quiz/Trivia Engine:
const quizQuestionMatrix = [
  { question: "Which language runs Unity?", options: ["C#", "Python", "JS"], correctIndex: 0 },
  { question: "What does FIFO mean?", options: ["First In Last Out", "First In First Out"], correctIndex: 1 }
];

let activeQuestionIndex = 0;
let userTotalScore = 0;

function evaluateUserSelection(selectedAnswerIndex) {
  let activeQuestion = quizQuestionMatrix[activeQuestionIndex];
  
  if (selectedAnswerIndex === activeQuestion.correctIndex) {
    userTotalScore++;
    alert("Correct answer! 🎉");
  } else {
    alert("Incorrect choice. ❌");
  }

  if (activeQuestionIndex < quizQuestionMatrix.length - 1) {
    activeQuestionIndex++;
    renderNextQuestionLayout();
  } else {
    alert(\`Quiz finished! Final score: \${userTotalScore} / \${quizQuestionMatrix.length}\`);
  }
}`,
      plan:
`📅 WEEKLY DEVELOPMENT HORIZON

Commit to a one-project-per-week milestone layout:
• Monday to Tuesday: Complete your logic maps, wireframes, and data structures.
• Wednesday to Thursday: Write the core programmatic functions and UI loops.
• Friday: Test edge cases, clean up variables, and eliminate bugs.
• Saturday: Deploy your code to GitHub and update your project portfolio.`,
      tip: "Finished build execution is always superior to an uncompleted perfect concept."
    },
    {
      title: "🚀 8. Level Progression",
      subtitle: "The long-term career milestone tracking roadmap",
      points: [
        "🟢 Stage 1: Basic Logic & Script Automations",
        "🟡 Stage 2: App Data Bindings & Local Databases",
        "🟠 Stage 3: Game Engines & Vector Physics Systems",
        "🔴 Stage 4: Enterprise Portfolios & Cloud Integration"
      ],
      theory:
`📚 PROFESSIONAL DEVELOPMENT HORIZONS & MILESTONE MARKS

Becoming an enterprise software engineer or game developer is a marathon, not a sprint. Breaking your goals down into manageable progression levels keeps you from burning out and gives you a clear path forward.

• Stage 1 (Months 0-1): Focus entirely on basic code execution logic. Master variables, conditions, loops, array structures, and simple script inputs using terminal environments.

• Stage 2 (Months 1-3): Move into building user interfaces and working with data persistence. Master state mechanics, component trees, and local database storage tools (like AsyncStorage or SQLite).

• Stage 3 (Months 3-6): Step into real-time simulation logic. Download Unity or Godot, study vector spaces, frame-independent physics calculation timings, input handling wrappers, and state machines.

• Stage 4 (Months 6+): Focus on building your professional profile. Build complex projects, clean up your public GitHub repositories, write clear documentation, and apply for developer internships.`,
      examples:
`💡 PORTFOLIO REQUIREMENTS FOR CAREER DEVELOPMENT

A compelling developer portfolio should display your practical ability to handle data lifecycle states cleanly. Ensure your GitHub contains:
1. A data tracker app (like this app!) featuring local data persistence and robust sorting filters.
2. A script automation tool that reads files or processes data arrays.
3. A complete mini game project built in a modern engine, featuring clean object-oriented code, collision logic, and structured state machines.`,
      plan:
`🏁 CURRENT WEEKLY REVIEW MARKS

Evaluate your progress every Sunday evening:
• Have you committed code to your GitHub repository this week?
• Can you confidently explain how your app's data structures map data onto the user screen?
• Are you pushing outside your comfort zone by trying to build unfamiliar features?`,
      tip: "Slow systemic progression maps build reliable development skills over time."
    }
  ];

  const currentModule = masterSyllabus[currentModuleIndex];

  const handleNextModule = () => {
    if (currentModuleIndex < masterSyllabus.length - 1) {
      setCurrentModuleIndex(currentModuleIndex + 1);
    } else {
      setCurrentModuleIndex(0);
    }
  };

  const handlePrevModule = () => {
    if (currentModuleIndex > 0) {
      setCurrentModuleIndex(currentModuleIndex - 1);
    } else {
      setCurrentModuleIndex(masterSyllabus.length - 1);
    }
  };

  return (
    <LinearGradient colors={['#000000', '#020617']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 15, paddingTop: 50, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.header}>Developer Core 🧠</Text>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, paddingHorizontal: 5 }}>
          <Text style={{ color: '#64748B', fontWeight: 'bold', fontSize: 12 }}>ACADEMY ROADMAP</Text>
          <Text style={{ color: '#83EEFF', fontWeight: 'bold', fontSize: 12 }}>STAGE {currentModuleIndex + 1} / {masterSyllabus.length}</Text>
        </View>
        
        <View style={styles.learnCard}>
          <Text style={styles.learnTopic}>{currentModule.title}</Text>
          <Text style={styles.learnConcept}>{currentModule.subtitle}</Text>
          
          <View style={styles.divider} />
          
          {currentModule.points.map((point, index) => (
            <Text key={index} style={styles.bulletPointText}>
              {point}
            </Text>
          ))}

          <Text style={styles.sectionHeaderLabel}>📖 TECHNICAL THEORY</Text>
          <View style={styles.theoryDataBlock}>
            <Text style={styles.theoryParagraphContent}>{currentModule.theory}</Text>
          </View>

          <Text style={styles.sectionHeaderLabel}>💻 REPOSITORY EXAMPLES</Text>
          <View style={styles.codeDataBlock}>
            <Text style={styles.codeSnippetContent}>{currentModule.examples}</Text>
          </View>

          <View style={[styles.tipBox, { marginTop: 15, backgroundColor: '#020617' }]}>
            <Text style={{ color: '#83EEFF', fontSize: 13, fontWeight: 'bold', marginBottom: 4 }}>📈 DAILY ACTION PLAN:</Text>
            <Text style={styles.strategyContentText}>{currentModule.plan}</Text>
          </View>
          
          <View style={[styles.tipBox, { marginTop: 15, borderColor: '#334155', backgroundColor: '#0B132B' }]}>
            <Text style={{ color: '#FFD700', fontWeight: 'bold', marginBottom: 4 }}>🚀 INSIDER STUDY METRIC:</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 14, lineHeight: 22 }}>{currentModule.tip}</Text>
          </View>
        </View>

        <View style={styles.navigationControlRow}>
          <TouchableOpacity style={styles.directionalBtn} onPress={handlePrevModule}>
            <Text style={{ color: '#83EEFF', fontWeight: 'bold', fontSize: 15 }}>◀ Back</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.directionalBtn, { backgroundColor: '#83EEFF' }]} onPress={handleNextModule}>
            <Text style={{ color: '#020617', fontWeight: 'bold', fontSize: 15 }}>Next Module ▶</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </LinearGradient>
  );
} 

/* ==========================================================================
   PRODUCTION SYSTEM SHEET DESIGNS (COMPACT OFFLINE EXPANSION READY)
   ========================================================================== */
const styles = StyleSheet.create({
  appContainer: { flex: 1, backgroundColor: '#000000' },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#83EEFF', marginBottom: 20 },
  card: { backgroundColor: '#0B0F1A', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 25 },
  label: { color: '#83EEFF', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  subLabel: { color: '#64748B', fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1E293B', padding: 14, borderRadius: 12, marginBottom: 16, color: '#FFFFFF', fontSize: 16 },
  dropdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  selectorBox: { flex: 0.6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#020617', borderWidth: 1, borderColor: '#1E293B', padding: 14, borderRadius: 12 },
  button: { backgroundColor: '#83EEFF', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 5 },
  task: { backgroundColor: '#0B0F1A', padding: 16, borderRadius: 14, marginTop: 12, borderLeftWidth: 4, borderLeftColor: '#83EEFF', borderWidth: 1, borderColor: '#1E293B', flexDirection: 'row', alignItems: 'center' },
  taskTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  taskTime: { color: '#83EEFF', fontSize: 14, fontWeight: '500' },
  dayBadgeIndicator: { backgroundColor: '#83EEFF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginLeft: 10 },
  emptyText: { color: '#64748B', textAlign: 'center', marginTop: 15, fontSize: 15, fontStyle: 'italic', lineHeight: 22 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#0B0F1A', width: '100%', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#1E293B' },
  modalTitle: { color: '#83EEFF', fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1E293B', alignItems: 'center' },
  closeBtn: { backgroundColor: '#83EEFF', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  weekGrid: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0B0F1A', padding: 10, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B' },
  dateCard: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 10, marginHorizontal: 2 },
  dateCardActive: { backgroundColor: '#83EEFF' },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  
  /* 🧠 EXPANDED LEARNING CARD SUB-ARCHITECTURE */
  learnCard: { backgroundColor: '#0B0F1A', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  learnTopic: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  learnConcept: { fontSize: 14, color: '#83EEFF', fontWeight: '500', marginBottom: 12 },
  divider: { height: 1, backgroundColor: '#1E293B', marginBottom: 12 },
  bulletPointText: { color: '#A0AEC0', fontSize: 14, lineHeight: 20, marginBottom: 6, paddingLeft: 2 },
  sectionHeaderLabel: { color: '#83EEFF', fontSize: 13, fontWeight: 'bold', marginTop: 18, marginBottom: 8, letterSpacing: 1 },
  
  theoryDataBlock: { backgroundColor: '#020617', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#1E293B' },
  theoryParagraphContent: { color: '#CBD5E1', fontSize: 14, lineHeight: 22, fontFamily: 'System' },
  
  codeDataBlock: { backgroundColor: '#000000', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#1E293B', marginTop: 4 },
  codeSnippetContent: { color: '#38BDF8', fontSize: 13, fontFamily: 'monospace', lineHeight: 18 },
  
  strategyContentText: { color: '#94A3B8', fontSize: 14, lineHeight: 20 },
  tipBox: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1E293B', borderRadius: 12, padding: 14 },
  
  navigationControlRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  directionalBtn: { flex: 0.48, backgroundColor: '#0B0F1A', borderWidth: 1, borderColor: '#1E293B', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 75, backgroundColor: '#0B0F1A', flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#1E293B', paddingBottom: 20, paddingTop: 10 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 14, fontWeight: '600' },
  navTextActive: { color: '#83EEFF' },
  navTextInactive: { color: '#64748B' },

  /* 📂 UPGRADED JOURNALING STYLE MATRIX COMPONENTS */
  folderTab: { backgroundColor: '#0B132B', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: '#1E293B', height: 40 },
  folderTabActive: { backgroundColor: '#83EEFF' },
  folderAddButton: { backgroundColor: '#020617', borderStyle: 'dashed', borderWidth: 1, borderColor: '#83EEFF', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, height: 40 },
  addLogButton: { backgroundColor: '#83EEFF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  journalCardFrame: { backgroundColor: '#0B0F1A', borderWidth: 1, borderColor: '#1E293B', borderRadius: 16, padding: 14, marginBottom: 16 },
  journalDateStampRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  journalDateText: { color: '#83EEFF', fontSize: 12, fontWeight: 'bold' },
  journalRenderedImage: { width: '100%', height: Dimensions.get('window').width * 0.5, borderRadius: 12, backgroundColor: '#020617', marginBottom: 10 },
  journalDescriptionText: { color: '#E2E8F0', fontSize: 14, lineHeight: 20 },
  imageSelectionWireframe: { height: 150, borderStyle: 'dashed', borderWidth: 1, borderColor: '#83EEFF', backgroundColor: '#020617', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16, padding: 10 }
});