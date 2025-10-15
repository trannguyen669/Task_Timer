import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Timer from '../components/Timer';
import Settings from '../components/Settings';
import Statistics from '../components/Statistics';
import { requestNotificationPermissions } from '../utils/notifications';
import { getSettings, saveSettings } from '../utils/storage';
import * as Haptics from 'expo-haptics';

const HomeScreen = () => {
  const [mode, setMode] = useState('work'); // 'work' or 'break'
  const [settings, setSettings] = useState({
    workDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15,
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [workSessionCount, setWorkSessionCount] = useState(0);
  const [timerKey, setTimerKey] = useState(0);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    await requestNotificationPermissions();
    const loadedSettings = await getSettings();
    setSettings(loadedSettings);
  };

  const handleTimerComplete = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    if (mode === 'work') {
      const newCount = workSessionCount + 1;
      setWorkSessionCount(newCount);
      
      // Sau 4 phiên làm việc, nghỉ dài
      if (newCount % 4 === 0) {
        alert('🎉 Hoàn thành 4 phiên! Nghỉ dài nào! 🌟');
      }
      
      setMode('break');
    } else {
      setMode('work');
    }
    setTimerKey(prev => prev + 1); // Force timer to reset
  };

  const handleTimerReset = () => {
    // Reset được gọi khi người dùng nhấn nút reset
  };

  const handleSaveSettings = async (newSettings) => {
    await saveSettings(newSettings);
    setSettings(newSettings);
    setTimerKey(prev => prev + 1); // Reset timer with new duration
  };

  const toggleMode = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMode(mode === 'work' ? 'break' : 'work');
    setTimerKey(prev => prev + 1);
  };

  const currentDuration = mode === 'work' 
    ? settings.workDuration 
    : settings.breakDuration;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pomodoro Timer</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowStats(true)}
          >
            <Text style={styles.headerButtonText}>📊</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowSettings(true)}
          >
            <Text style={styles.headerButtonText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Work Session Counter */}
      <View style={styles.sessionCounter}>
        <Text style={styles.sessionText}>
          🍅 Phiên đã hoàn thành: {workSessionCount}
        </Text>
        {workSessionCount > 0 && workSessionCount % 4 === 0 && (
          <Text style={styles.milestoneText}>
            ⭐ Cột mốc: {workSessionCount} phiên!
          </Text>
        )}
      </View>

      {/* Timer */}
      <View style={styles.timerContainer}>
        <Timer
          key={timerKey}
          mode={mode}
          duration={currentDuration}
          onComplete={handleTimerComplete}
          onReset={handleTimerReset}
        />
      </View>

      {/* Mode Toggle */}
      <TouchableOpacity style={styles.modeToggle} onPress={toggleMode}>
        <Text style={styles.modeToggleText}>
          Chuyển sang {mode === 'work' ? '☕ Nghỉ ngơi' : '🎯 Làm việc'}
        </Text>
      </TouchableOpacity>

      {/* Quick Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ Hướng dẫn sử dụng</Text>
        <Text style={styles.infoText}>
          • Nhấn "Bắt đầu" để bắt đầu phiên làm việc{'\n'}
          • Timer sẽ chạy ngầm và thông báo khi hết giờ{'\n'}
          • Sau mỗi 4 phiên làm việc, nghỉ dài 15-30 phút{'\n'}
          • Xem thống kê để theo dõi tiến độ của bạn
        </Text>
      </View>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <Settings
            settings={settings}
            onSave={handleSaveSettings}
            onClose={() => setShowSettings(false)}
          />
        </SafeAreaView>
      </Modal>

      {/* Statistics Modal */}
      <Modal
        visible={showStats}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowStats(false)}
            >
              <Text style={styles.closeButtonText}>✕ Đóng</Text>
            </TouchableOpacity>
          </View>
          <Statistics />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ecf0f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonText: {
    fontSize: 20,
  },
  sessionCounter: {
    padding: 15,
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sessionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34495e',
  },
  milestoneText: {
    fontSize: 14,
    color: '#f39c12',
    marginTop: 5,
    fontWeight: 'bold',
  },
  timerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeToggle: {
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#3498db',
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#3498db',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  modeToggleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#e8f4f8',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#34495e',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 10,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#e74c3c',
    fontWeight: '600',
  },
});

export default HomeScreen;
