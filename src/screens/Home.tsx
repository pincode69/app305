import React, { useState, useEffect, useRef } from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Animated,
  Image,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

type Props = {
  navigation: any;
};

const TOTAL_EGGS_KEY = 'totalEggsCollected';
const COINS_KEY = 'totalCoins';
const XP_KEY = 'totalXP';
const DAILY_BONUS_CLAIMED_KEY = 'dailyBonusClaimed';
const DAILY_BONUS_DATE_KEY = 'dailyBonusDate';

export default function HomeScreen({ navigation }: Props) {
  const [coins, setCoins] = useState(30);
  const [totalEggs, setTotalEggs] = useState(0);
  const [xp, setXP] = useState(0);
  const [dailyBonusClaimed, setDailyBonusClaimed] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Load total eggs and coins count when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      const loadData = async () => {
        try {
          const [eggsData, coinsData, xpData, bonusClaimed, bonusDate] = await Promise.all([
            AsyncStorage.getItem(TOTAL_EGGS_KEY),
            AsyncStorage.getItem(COINS_KEY),
            AsyncStorage.getItem(XP_KEY),
            AsyncStorage.getItem(DAILY_BONUS_CLAIMED_KEY),
            AsyncStorage.getItem(DAILY_BONUS_DATE_KEY),
          ]);
          
          if (eggsData !== null) {
            setTotalEggs(parseInt(eggsData, 10));
          } else {
            // Initialize with default eggs if not set
            setTotalEggs(0);
            await AsyncStorage.setItem(TOTAL_EGGS_KEY, '0');
          }
          
          if (coinsData !== null) {
            setCoins(parseInt(coinsData, 10));
          } else {
            // Initialize with default coins if not set
            setCoins(30);
            await AsyncStorage.setItem(COINS_KEY, '30');
          }

          if (xpData !== null) {
            setXP(parseInt(xpData, 10));
          } else {
            // Initialize with default XP if not set
            setXP(0);
            await AsyncStorage.setItem(XP_KEY, '0');
          }

          // Check if daily bonus was claimed today
          const today = new Date().toDateString();
          if (bonusDate === today && bonusClaimed === 'true') {
            setDailyBonusClaimed(true);
          } else {
            setDailyBonusClaimed(false);
          }
        } catch (error) {
          console.error('Error loading data:', error);
        }
      };
      loadData();
    }, [])
  );

  // Pulse animation for daily bonus button
  useEffect(() => {
    if (!dailyBonusClaimed) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [dailyBonusClaimed, pulseAnim]);

  const handleDailyBonus = async () => {
    // Scale animation on press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    try {
      const today = new Date().toDateString();
      await AsyncStorage.setItem(DAILY_BONUS_CLAIMED_KEY, 'true');
      await AsyncStorage.setItem(DAILY_BONUS_DATE_KEY, today);
      
      // Add bonus coins (e.g., 50 coins)
      const currentCoins = coins;
      const newCoins = currentCoins + 50;
      setCoins(newCoins);
      await AsyncStorage.setItem(COINS_KEY, newCoins.toString());
      
      setDailyBonusClaimed(true);
    } catch (error) {
      console.error('Error claiming daily bonus:', error);
    }
  };

  return (
    <ImageBackground
      source={require('@assets/images/bg.png')}
      style={styles.container}
    >
      <SafeAreaProvider style={styles.container}>
        <SafeAreaView style={styles.safeContainer}>

          {/* ---------- HEADER CUSTOM ---------- */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.infoButton}
              onPress={() => navigation.navigate('Information')}
            >
              <Text style={styles.infoButtonText}>i</Text>
            </TouchableOpacity>

            <View style={styles.statsContainer}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>XP</Text>
                <Text style={styles.statValue}>{xp}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Coins</Text>
                <View style={styles.statValueContainer}>
                  <Image
                    source={require('@assets/images/coin.png')}
                    style={styles.coinImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.statValue}>{coins}</Text>
                </View>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Eggs</Text>
                <Text style={styles.statValue}>{totalEggs}</Text>
              </View>
            </View>
          </View>

          {/* ---------- CONTENT ---------- */}
          <View style={styles.mainContainer}>
            <Text style={styles.description}>
              Help your chicken run around the farm, collect eggs, and sell them
              to earn coins and upgrade your farm!
            </Text>

            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {!dailyBonusClaimed && (
                <TouchableOpacity
                  onPress={handleDailyBonus}
                  activeOpacity={0.8}
                >
                  <Animated.View
                    style={[
                      styles.dailyBonusBtn,
                      {
                        transform: [
                          { scale: pulseAnim },
                          { scale: scaleAnim },
                        ],
                      },
                    ]}
                  >
                    <Text style={styles.dailyBonusBtnText}>Claim Daily Bonus</Text>
                  </Animated.View>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.btn}
                onPress={() => navigation.navigate('Game')}
              >
                <Image
                  source={require('@assets/images/btns/start-for-chicken.png')}
                  style={styles.btnImage}
                  resizeMode="contain"
                />
                <Text style={styles.btnText}>Start Egg Run</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btn}
                onPress={() => navigation.navigate('Shop')}
              >
                <Image
                  source={require('@assets/images/btns/hay-for-shop.png')}
                  style={styles.btnImageHay}
                  resizeMode="contain"
                />
                <Text style={styles.btnText}>Shop</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btn}
                onPress={() => navigation.navigate('TopScore')}
              >
                <Image
                  source={require('@assets/images/btns/tractor-for-top-score.png')}
                  style={styles.btnImageTopScore}
                  resizeMode="contain"
                />
                <Text style={styles.btnText}>Top Score</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btn}
                onPress={() => navigation.navigate('Settings')}
              >
                <Text style={styles.btnText}>Settings</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  safeContainer: {
    flex: 1,
    paddingHorizontal: 30,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginBottom: 10,
  },

  infoButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  statLabel: {
    fontFamily: 'Fredoka',
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  statValue: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#ffcc00',
    fontWeight: 'bold',
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  coinImage: {
    width: 20,
    height: 20,
  },

  mainContainer: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
    gap: 16,
  },

  description: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 10,
    paddingTop: 20,
    paddingBottom: 10,
    fontFamily: 'Fredoka',
  },

  btn: {
    backgroundColor: '#ffcc00',
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 20,
    width: '90%',
    alignItems: 'center',
    position: 'relative',
    minHeight: 70,
    justifyContent: 'center',
  },

  btnImage: {
    position: 'absolute',
    width: 60,
    height: 60,
    right: 20,
    top: '50%',
    transform: [{ translateY: -40 }],
  },
  btnImageHay: {
    position: 'absolute',
    width: 100,
    height: 100,
    left: 0,
    bottom: 0,
    transform: [{ rotate: '-10deg' }],
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  btnImageTopScore: {
    position: 'absolute',
    width: 80,
    height: 80,
    right: -20,
    transform: [{ rotate: '10deg' }],
  },

  btnText: {
    fontFamily: 'Fredoka',
    fontSize: 26,
    color: '#000',
    fontWeight: 'bold',
  },

  dailyBonusBtn: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 25,
    width: 300,
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#66BB6A',
  },

  dailyBonusBtnText: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
