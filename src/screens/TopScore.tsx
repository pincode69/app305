import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from "@react-native-community/blur";

type Props = {
  navigation: any;
};

type GameData = {
  id: string;
  startTime: string;
  timeSpent: number; // in seconds
  eggsCaught: number;
  xpGained: number;
  timestamp: number;
};

const GAME_HISTORY_KEY = 'gameHistory';

export default function TopScoreScreen({ navigation }: Props) {
  const [gameHistory, setGameHistory] = useState<GameData[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      const loadGameHistory = async () => {
        try {
          const historyJson = await AsyncStorage.getItem(GAME_HISTORY_KEY);
          if (historyJson) {
            const history: GameData[] = JSON.parse(historyJson);
            // Sort by eggs caught (highest to lowest)
            const sortedHistory = history.sort((a, b) => b.eggsCaught - a.eggsCaught);
            setGameHistory(sortedHistory);
          }
        } catch (error) {
          console.error('Error loading game history:', error);
        }
      };

      loadGameHistory();
    }, [])
  );

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const clearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all game history? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(GAME_HISTORY_KEY);
              setGameHistory([]);
            } catch (error) {
              console.error('Error clearing game history:', error);
              Alert.alert('Error', 'Failed to clear game history.');
            }
          },
        },
      ]
    );
  };

  return (
    <ImageBackground
      source={require('@assets/images/bg.png')}
      style={styles.container}
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            {gameHistory.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearHistory}
              >
                <Text style={styles.clearButtonText}>Clear History</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.title}>Top Score</Text>

            {gameHistory.length === 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionText}>
                  No game history yet. Play some games to see your statistics here!
                </Text>
              </View>
            ) : (
              <View style={styles.historyContainer}>
                {gameHistory.map((game, index) => (
                  <View key={game.id} style={styles.gameCard}>
                    <BlurView
                      blurType="light"
                      blurAmount={2}
                      reducedTransparencyFallbackColor="white"
                      style={styles.absolute}
                    />
                    
                    <View style={styles.gameHeader}>
                      <Text style={styles.gameRank}>#{index + 1}</Text>
                      <Text style={styles.gameDate}>{formatDate(game.startTime)}</Text>
                    </View>
                    <View style={styles.gameStats}>
                      <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Eggs Caught:</Text>
                        <Text style={styles.statValue}>{game.eggsCaught}</Text>
                      </View>
                      <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Time Spent:</Text>
                        <Text style={styles.statValue}>{formatTime(game.timeSpent)}</Text>
                      </View>
                      <View style={styles.statRow}>
                        <Text style={styles.statLabel}>XP Gained:</Text>
                        <Text style={[styles.statValue, game.xpGained >= 0 ? styles.xpPositive : styles.xpNegative]}>
                          {game.xpGained >= 0 ? '+' : ''}{game.xpGained}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
    paddingBottom: 40,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  header: {
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#fff',
  },
  clearButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 77, 77, 0.3)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 77, 77, 0.5)',
  },
  clearButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 16,
    color: '#fff',
  },
  content: {
    paddingBottom: 20,
  },
  title: {
    fontFamily: 'Fredoka',
    fontSize: 42,
    textAlign: 'center',
    color: '#fff',
    marginBottom: 30,
  },
  section: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    borderRadius: 15,
  },
  sectionText: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 26,
  },
  historyContainer: {
    width: '100%',
    gap: 15,
  },
  absolute: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  gameCard: {
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',

    overflow: 'hidden',
    position: 'relative'
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  gameRank: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#ffcc00',
    fontWeight: 'bold',
  },
  gameDate: {
    fontFamily: 'Fredoka',
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  gameStats: {
    gap: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: 'Fredoka',
    fontSize: 16,
    color: '#fff',
  },
  statValue: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#ffcc00',
    fontWeight: 'bold',
  },
  xpPositive: {
    color: '#4CAF50',
  },
  xpNegative: {
    color: '#FF6B6B',
  },
});

