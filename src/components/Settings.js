import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';

const Settings = ({ settings, onSave, onClose }) => {
  const [workDuration, setWorkDuration] = useState(settings.workDuration.toString());
  const [breakDuration, setBreakDuration] = useState(settings.breakDuration.toString());
  const [longBreakDuration, setLongBreakDuration] = useState(settings.longBreakDuration.toString());

  const handleSave = async () => {
    const newSettings = {
      workDuration: parseInt(workDuration) || 25,
      breakDuration: parseInt(breakDuration) || 5,
      longBreakDuration: parseInt(longBreakDuration) || 15,
    };
    
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSave(newSettings);
    onClose();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>⚙️ Cài đặt</Text>

        <View style={styles.settingGroup}>
          <Text style={styles.label}>Thời gian làm việc (phút)</Text>
          <TextInput
            style={styles.input}
            value={workDuration}
            onChangeText={setWorkDuration}
            keyboardType="number-pad"
            placeholder="25"
          />
        </View>

        <View style={styles.settingGroup}>
          <Text style={styles.label}>Thời gian nghỉ ngắn (phút)</Text>
          <TextInput
            style={styles.input}
            value={breakDuration}
            onChangeText={setBreakDuration}
            keyboardType="number-pad"
            placeholder="5"
          />
        </View>

        <View style={styles.settingGroup}>
          <Text style={styles.label}>Thời gian nghỉ dài (phút)</Text>
          <TextInput
            style={styles.input}
            value={longBreakDuration}
            onChangeText={setLongBreakDuration}
            keyboardType="number-pad"
            placeholder="15"
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.infoText}>
            💡 Mẹo: Phương pháp Pomodoro chuẩn sử dụng 25 phút làm việc và 5 phút nghỉ ngắn.
            Sau 4 phiên làm việc, nên nghỉ dài 15-30 phút.
          </Text>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.buttonText}>Lưu</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.buttonText}>Hủy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 30,
    textAlign: 'center',
  },
  settingGroup: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#3498db',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    backgroundColor: '#f8f9fa',
  },
  info: {
    backgroundColor: '#e8f4f8',
    padding: 15,
    borderRadius: 10,
    marginVertical: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  infoText: {
    fontSize: 14,
    color: '#34495e',
    lineHeight: 22,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 10,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#27ae60',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#27ae60',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#95a5a6',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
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

export default Settings;
