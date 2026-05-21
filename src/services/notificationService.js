import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

// 1. Unified Handler (Declare this once)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true, // Crucial for sound
    shouldSetBadge: true,
  }),
});

// 2. Corrected Channel Setup
export async function setupAlarmChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('alarm-channel', {
      name: 'Critical Alarms',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'alarm.wav', // Ensure alarm.wav exists in android/app/src/main/res/raw/
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F',
      enableVibrate: true,
    });
  }
}

// 3. Permission Request
export async function requestNotificationPermissions() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert("Permission Required", "Notifications are needed for reminders.");
  }
}

// 4. Corrected Scheduling (Trigger must be an object)
export async function scheduleAlarm(title, body, triggerDate) {
  await setupAlarmChannel(); // Ensure channel exists before scheduling
  await Notifications.scheduleNotificationAsync({
    content: {
      title: title,
      body: body,
      sound: 'alarm.wav', 
      data: { isAlarm: true },
    },
    trigger: triggerDate, // e.g., new Date(Date.now() + 5000)
    channelId: 'alarm-channel',
  });
}