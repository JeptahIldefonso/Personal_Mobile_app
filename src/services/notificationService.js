import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function requestNotificationPermissions() { // <--- ENSURE THIS WORD IS HERE
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert("Permission Required", "Notifications are needed for reminders.");
  }
}

async function ensureChannelExists() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('tasks', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.MAX,
    });
  }
}

export async function scheduleTaskNotification(task) {
  await ensureChannelExists();
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Reminder",
        body: task.title,
      },
      trigger: {
        seconds: 5, // Testing delay
        channelId: 'tasks',
      },
    });
  } catch (error) {
    console.error('Error:', error);
  }
}