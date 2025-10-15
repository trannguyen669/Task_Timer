import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { getLast7DaysStats, getSessions } from '../utils/storage';

const Statistics = () => {
  const [chartData, setChartData] = useState(null);
  const [todayStats, setTodayStats] = useState({ work: 0, break: 0 });
  const [totalStats, setTotalStats] = useState({ work: 0, break: 0 });

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    // Load chart data
    const last7Days = await getLast7DaysStats();
    setChartData({
      labels: last7Days.map(d => d.date),
      datasets: [{
        data: last7Days.map(d => d.sessions),
      }],
    });

    // Load all sessions
    const allSessions = await getSessions();
    
    // Today's stats
    const today = new Date().toDateString();
    const todaySessions = allSessions.filter(session => {
      const sessionDate = new Date(session.timestamp).toDateString();
      return sessionDate === today;
    });
    
    setTodayStats({
      work: todaySessions.filter(s => s.type === 'work').length,
      break: todaySessions.filter(s => s.type === 'break').length,
    });

    // Total stats
    setTotalStats({
      work: allSessions.filter(s => s.type === 'work').length,
      break: allSessions.filter(s => s.type === 'break').length,
    });
  };

  const screenWidth = Dimensions.get('window').width;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📊 Thống kê</Text>

      {/* Today Stats */}
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Hôm nay</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{todayStats.work}</Text>
            <Text style={styles.statLabel}>Phiên làm việc</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{todayStats.break}</Text>
            <Text style={styles.statLabel}>Phiên nghỉ ngơi</Text>
          </View>
        </View>
        <Text style={styles.totalTime}>
          ⏱️ Tổng thời gian: {todayStats.work * 25} phút
        </Text>
      </View>

      {/* Total Stats */}
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Tổng cộng</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalStats.work}</Text>
            <Text style={styles.statLabel}>Phiên làm việc</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalStats.break}</Text>
            <Text style={styles.statLabel}>Phiên nghỉ ngơi</Text>
          </View>
        </View>
        <Text style={styles.totalTime}>
          ⏱️ Tổng thời gian: {totalStats.work * 25} phút ({Math.round(totalStats.work * 25 / 60)} giờ)
        </Text>
      </View>

      {/* Chart */}
      {chartData && chartData.datasets[0].data.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>7 ngày gần nhất</Text>
          <BarChart
            data={chartData}
            width={screenWidth - 60}
            height={220}
            yAxisLabel=""
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(52, 152, 219, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(44, 62, 80, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForLabels: {
                fontSize: 12,
              },
            }}
            style={styles.chart}
            showValuesOnTopOfBars={true}
            fromZero={true}
          />
          <Text style={styles.chartNote}>
            Số phiên làm việc hoàn thành mỗi ngày
          </Text>
        </View>
      )}

      {/* Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>💡 Lời khuyên</Text>
        <Text style={styles.tipsText}>
          • Cố gắng hoàn thành ít nhất 4 phiên mỗi ngày{'\n'}
          • Không bỏ qua thời gian nghỉ ngơi{'\n'}
          • Tắt thông báo và tập trung khi làm việc{'\n'}
          • Uống nước và vận động trong giờ nghỉ
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    padding: 20,
    textAlign: 'center',
  },
  statsCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34495e',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#3498db',
  },
  statLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 5,
  },
  totalTime: {
    fontSize: 16,
    color: '#27ae60',
    textAlign: 'center',
    fontWeight: '600',
  },
  chartCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  chart: {
    marginVertical: 15,
    borderRadius: 16,
  },
  chartNote: {
    fontSize: 13,
    color: '#7f8c8d',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  tipsCard: {
    backgroundColor: '#fff3cd',
    margin: 15,
    marginBottom: 30,
    padding: 20,
    borderRadius: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 10,
  },
  tipsText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 24,
  },
});

export default Statistics;
