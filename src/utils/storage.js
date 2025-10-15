import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSIONS_KEY = '@pomodoro_sessions';
const SETTINGS_KEY = '@pomodoro_settings';

// Lưu phiên làm việc
export const saveSession = async (session) => {
  try {
    const existingSessions = await getSessions();
    const updatedSessions = [session, ...existingSessions];
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
    return true;
  } catch (error) {
    console.error('Error saving session:', error);
    return false;
  }
};

// Lấy tất cả phiên làm việc
export const getSessions = async () => {
  try {
    const sessionsJson = await AsyncStorage.getItem(SESSIONS_KEY);
    return sessionsJson ? JSON.parse(sessionsJson) : [];
  } catch (error) {
    console.error('Error getting sessions:', error);
    return [];
  }
};

// Xóa tất cả phiên làm việc
export const clearSessions = async () => {
  try {
    await AsyncStorage.removeItem(SESSIONS_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing sessions:', error);
    return false;
  }
};

// Lưu cài đặt
export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

// Lấy cài đặt
export const getSettings = async () => {
  try {
    const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
    return settingsJson ? JSON.parse(settingsJson) : {
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
    };
  } catch (error) {
    console.error('Error getting settings:', error);
    return {
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
    };
  }
};

// Lấy thống kê theo ngày
export const getSessionsByDate = async (dateString) => {
  try {
    const sessions = await getSessions();
    return sessions.filter(session => {
      const sessionDate = new Date(session.timestamp).toDateString();
      const targetDate = new Date(dateString).toDateString();
      return sessionDate === targetDate;
    });
  } catch (error) {
    console.error('Error getting sessions by date:', error);
    return [];
  }
};

// Lấy thống kê 7 ngày gần nhất
export const getLast7DaysStats = async () => {
  try {
    const sessions = await getSessions();
    const last7Days = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();

      const daySessions = sessions.filter(session => {
        const sessionDate = new Date(session.timestamp).toDateString();
        return sessionDate === dateString;
      });

      const workSessions = daySessions.filter(s => s.type === 'work').length;

      last7Days.push({
        date: date.getDate() + '/' + (date.getMonth() + 1),
        sessions: workSessions,
      });
    }

    return last7Days;
  } catch (error) {
    console.error('Error getting last 7 days stats:', error);
    return [];
  }
};
