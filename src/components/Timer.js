import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { scheduleNotification, cancelAllNotifications } from '../utils/notifications';
import { saveSession } from '../utils/storage';

const Timer = ({ mode, duration, onComplete, onReset }) => {
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    setTimeLeft(duration * 60);
    setIsActive(false);
    setIsPaused(false);
  }, [duration, mode]);

  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            handleTimerComplete();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isActive, isPaused]);

  const handleTimerComplete = async () => {
    setIsActive(false);
    clearInterval(intervalRef.current);
    await deactivateKeepAwake();
    await cancelAllNotifications();
    
    // Rung điện thoại
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Lưu phiên làm việc
    await saveSession({
      type: mode,
      duration: duration,
      timestamp: new Date().toISOString(),
      completed: true,
    });
    
    onComplete();
  };

  const handleStart = async () => {
    if (!isActive) {
      setIsActive(true);
      setIsPaused(false);
      await activateKeepAwakeAsync();
      
      // Lên lịch thông báo
      const message = mode === 'work' 
        ? '🎉 Hết giờ làm việc! Hãy nghỉ ngơi một chút.' 
        : '⚡ Hết giờ nghỉ! Tiếp tục làm việc nào.';
      await scheduleNotification('Pomodoro Timer', message, timeLeft);
      
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const handlePause = async () => {
    setIsPaused(true);
    await cancelAllNotifications();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleResume = async () => {
    setIsPaused(false);
    const message = mode === 'work' 
      ? '🎉 Hết giờ làm việc! Hãy nghỉ ngơi một chút.' 
      : '⚡ Hết giờ nghỉ! Tiếp tục làm việc nào.';
    await scheduleNotification('Pomodoro Timer', message, timeLeft);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleReset = async () => {
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(duration * 60);
    clearInterval(intervalRef.current);
    await deactivateKeepAwake();
    await cancelAllNotifications();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onReset();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;

  return (
    <View style={styles.container}>
      <View style={[
        styles.timerCircle,
        { borderColor: mode === 'work' ? '#e74c3c' : '#27ae60' }
      ]}>
        <Text style={styles.modeText}>
          {mode === 'work' ? '🎯 LÀM VIỆC' : '☕ NGHỈ NGƠI'}
        </Text>
        <Text style={styles.timeText}>{formatTime(timeLeft)}</Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${progress}%`,
                backgroundColor: mode === 'work' ? '#e74c3c' : '#27ae60'
              }
            ]} 
          />
        </View>
      </View>

      <View style={styles.controls}>
        {!isActive ? (
          <TouchableOpacity style={styles.startButton} onPress={handleStart}>
            <Text style={styles.buttonText}>Bắt đầu</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity 
              style={styles.pauseButton} 
              onPress={isPaused ? handleResume : handlePause}
            >
              <Text style={styles.buttonText}>
                {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.buttonText}>Đặt lại</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  timerCircle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modeText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#34495e',
  },
  timeText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#2c3e50',
    fontVariant: ['tabular-nums'],
  },
  progressBar: {
    width: '80%',
    height: 8,
    backgroundColor: '#ecf0f1',
    borderRadius: 4,
    marginTop: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  controls: {
    flexDirection: 'row',
    marginTop: 40,
    gap: 15,
  },
  startButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#3498db',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  pauseButton: {
    backgroundColor: '#f39c12',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#f39c12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  resetButton: {
    backgroundColor: '#95a5a6',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#95a5a6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Timer;
