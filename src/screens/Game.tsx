import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const ROAD_WIDTH = SCREEN_WIDTH * 0.8;
const ROAD_LEFT = SCREEN_WIDTH * 0.1;
const CHICKEN_SIZE = 60;
const EGG_SIZE = 40;
const ROCK_SIZE = 45;
const CHICKEN_Y = SCREEN_HEIGHT - 250 - CHICKEN_SIZE;
const DASH_LENGTH = 30;
const DASH_GAP = 30;

type Props = {
  navigation: any;
};

type FallingItem = {
  id: string;
  x: number;
  y: Animated.Value;
  yPosition: number;
  type: 'egg' | 'rock';
  isCollected?: boolean;
};

const TOTAL_EGGS_KEY = 'totalEggsCollected';
const XP_KEY = 'totalXP';
const GAME_HISTORY_KEY = 'gameHistory';

type GameData = {
  id: string;
  startTime: string;
  timeSpent: number; // in seconds
  eggsCaught: number;
  xpGained: number;
  timestamp: number;
};

export default function GameScreen({ navigation }: Props) {
  const [eggsCollected, setEggsCollected] = useState(0);
  const [totalEggs, setTotalEggs] = useState(0);
  const [isStunned, setIsStunned] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [fallingItems, setFallingItems] = useState<FallingItem[]>([]);
  const [timeSpent, setTimeSpent] = useState(0); // in seconds
  const [rocksCaught, setRocksCaught] = useState(0);
  const [gameStartTime, setGameStartTime] = useState<Date | null>(null);
  const [currentXP, setCurrentXP] = useState(0);
  
  const chickenX = useRef(new Animated.Value(SCREEN_WIDTH / 2 - CHICKEN_SIZE / 2)).current;
  const leftLineY = useRef(new Animated.Value(0)).current;
  const rightLineY = useRef(new Animated.Value(0)).current;
  const redOverlay = useRef(new Animated.Value(0)).current;
  
  const itemIdCounter = useRef(0);
  const gameLoopRef = useRef<number | null>(null);
  const itemSpawnTimerRef = useRef<any>(null);
  const chickenXPosition = useRef(SCREEN_WIDTH / 2 - CHICKEN_SIZE / 2);
  const totalEggsRef = useRef(0);
  const timerRef = useRef<any>(null);

  // Load total eggs count
  useEffect(() => {
    const loadTotalEggs = async () => {
      try {
        const saved = await AsyncStorage.getItem(TOTAL_EGGS_KEY);
        if (saved !== null) {
          const count = parseInt(saved, 10);
          setTotalEggs(count);
          totalEggsRef.current = count;
        }
      } catch (error) {
        console.error('Error loading total eggs:', error);
      }
    };
    loadTotalEggs();
  }, []);

  // Sync ref with state
  useEffect(() => {
    totalEggsRef.current = totalEggs;
  }, [totalEggs]);

  // Save total eggs count
  const saveTotalEggsRef = useRef(async (count: number) => {
    try {
      await AsyncStorage.setItem(TOTAL_EGGS_KEY, count.toString());
    } catch (error) {
      console.error('Error saving total eggs:', error);
    }
  });

  // Block swipe-to-go-back gesture during game
  useFocusEffect(
    React.useCallback(() => {
      navigation.setOptions({
        gestureEnabled: false,
        fullScreenGestureEnabled: false,
      });

      return () => {
        // Re-enable when leaving screen
        navigation.setOptions({
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
        });
      };
    }, [navigation])
  );

  // Animate dashed lines
  useEffect(() => {
    if (!gameStarted) return;

    const animateLines = () => {
      leftLineY.setValue(0);
      rightLineY.setValue(0);
      
      Animated.loop(
        Animated.timing(leftLineY, {
          toValue: DASH_LENGTH + DASH_GAP,
          duration: 200,
          useNativeDriver: true,
        })
      ).start();

      Animated.loop(
        Animated.timing(rightLineY, {
          toValue: DASH_LENGTH + DASH_GAP,
          duration: 200,
          useNativeDriver: true,
        })
      ).start();
    };

    animateLines();
  }, [gameStarted]);

  // Pan responder for chicken movement
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Only respond to horizontal movements to prevent scrolling
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        if (isStunned) return;
        chickenX.setOffset(chickenX._value);
        chickenX.setValue(0);
        chickenXPosition.current = chickenX._value + chickenX._offset;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (isStunned) return;
        const newX = gestureState.dx;
        const minX = ROAD_LEFT;
        const maxX = ROAD_LEFT + ROAD_WIDTH - CHICKEN_SIZE;
        const clampedX = Math.max(minX, Math.min(maxX, chickenX._offset + newX));
        chickenX.setValue(clampedX - chickenX._offset);
        chickenXPosition.current = clampedX;
      },
      onPanResponderRelease: () => {
        if (isStunned) return;
        chickenX.flattenOffset();
        chickenXPosition.current = chickenX._value;
      },
    })
  ).current;

  // Spawn falling items
  useEffect(() => {
    if (!gameStarted) return;

    const spawnItem = () => {
      const isEgg = Math.random() > 0.3; // 70% eggs, 30% rocks
      const randomX = ROAD_LEFT + Math.random() * (ROAD_WIDTH - (isEgg ? EGG_SIZE : ROCK_SIZE));
      
      const newItem: FallingItem = {
        id: `item-${itemIdCounter.current++}`,
        x: randomX,
        y: new Animated.Value(-(isEgg ? EGG_SIZE : ROCK_SIZE)),
        yPosition: -(isEgg ? EGG_SIZE : ROCK_SIZE),
        type: isEgg ? 'egg' : 'rock',
      };

      setFallingItems((prev) => [...prev, newItem]);

      // Track Y position for collision detection
      const yListener = newItem.y.addListener(({ value }) => {
        setFallingItems((prev) =>
          prev.map((item) =>
            item.id === newItem.id ? { ...item, yPosition: value } : item
          )
        );
      });

      // Animate item falling
      Animated.timing(newItem.y, {
        toValue: SCREEN_HEIGHT + 100,
        duration: 3000 + Math.random() * 2000,
        useNativeDriver: true,
      }).start(({ finished }) => {
        newItem.y.removeListener(yListener);
        if (finished) {
          setFallingItems((prev) => prev.filter((item) => item.id !== newItem.id));
        }
      });
    };

    // Spawn items every 1-2 seconds
    const spawnInterval = setInterval(() => {
      spawnItem();
    }, 1000 + Math.random() * 1000);

    itemSpawnTimerRef.current = spawnInterval;

    return () => {
      if (spawnInterval) clearInterval(spawnInterval);
    };
  }, [gameStarted]);

  // Track chicken X position
  useEffect(() => {
    if (!gameStarted) return;

    const xListener = chickenX.addListener(({ value }) => {
      chickenXPosition.current = value;
    });

    return () => {
      chickenX.removeListener(xListener);
    };
  }, [gameStarted]);

  // Game loop with collision detection (similar to plane catching birds)
  useEffect(() => {
    if (!gameStarted || isGameOver) return;

    const gameLoop = () => {
      if (!gameStarted || isGameOver) return;

      if (!isStunned) {
        const chickenCurrentX = chickenXPosition.current;
        const chickenLeft = chickenCurrentX;
        const chickenRight = chickenCurrentX + CHICKEN_SIZE;
        const chickenTop = CHICKEN_Y;
        const chickenBottom = CHICKEN_Y + CHICKEN_SIZE;

        setFallingItems((prevItems) => {
          let eggCountToAdd = 0;
          let shouldStun = false;

          const updatedItems = prevItems.map((item) => {
            const itemY = item.yPosition;
            const itemX = item.x;
            const itemSize = item.type === 'egg' ? EGG_SIZE : ROCK_SIZE;
            const itemTop = itemY;
            const itemBottom = itemY + itemSize;
            const itemLeft = itemX;
            const itemRight = itemX + itemSize;

            // Check horizontal overlap
            const intersectsHorizontally =
              chickenRight > itemLeft && chickenLeft < itemRight;

            if (!intersectsHorizontally) {
              return item; // Keep item, no collision
            }

            // Check vertical overlap (egg/rock reaches chicken)
            const intersectsVertically =
              itemBottom > chickenTop && itemTop < chickenBottom;

            if (intersectsVertically) {
              if (item.type === 'egg') {
                // Egg caught by chicken - add to count
                eggCountToAdd += 1;
                item.y.stopAnimation();
                return null; // Remove egg
              } else if (item.type === 'rock') {
                // Rock hits chicken - stun effect
                shouldStun = true;
                item.y.stopAnimation();

                // Increment rocks caught and subtract XP
                setRocksCaught((prev) => {
                  const newRocks = prev + 1;
                  // Update XP immediately when rock is caught
                  const xpFromTime = Math.floor(timeSpent / 30);
                  const xpPenalty = newRocks * 10;
                  const xpGained = Math.max(0, xpFromTime - xpPenalty);
                  setCurrentXP(xpGained);
                  return newRocks;
                });

                // Red light effect
                Animated.sequence([
                  Animated.timing(redOverlay, {
                    toValue: 1,
                    duration: 100,
                    useNativeDriver: true,
                  }),
                  Animated.timing(redOverlay, {
                    toValue: 0,
                    duration: 100,
                    useNativeDriver: true,
                  }),
                ]).start();

                // Unstun after delay
                setTimeout(() => {
                  setIsStunned(false);
                }, 500);

                return null; // Remove rock
              }
            }

            return item; // Keep item, no collision
          }).filter((item): item is FallingItem => item !== null);

          // Update counts if eggs were collected (similar to plane catching birds)
          if (eggCountToAdd > 0) {
            setEggsCollected((prev) => {
              const newCount = prev + eggCountToAdd;
              return newCount;
            });
            const newTotal = totalEggsRef.current + eggCountToAdd;
            totalEggsRef.current = newTotal;
            setTotalEggs(newTotal);
            // Save to storage asynchronously
            saveTotalEggsRef.current(newTotal);
          }

          // Apply stun if rock hit
          if (shouldStun) {
            setIsStunned(true);
          }

          return updatedItems;
        });
      }

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameStarted, isGameOver, isStunned]);


  const startGame = async () => {
    setGameStarted(true);
    setEggsCollected(0);
    setFallingItems([]);
    setIsStunned(false);
    setTimeSpent(0);
    setRocksCaught(0);
    setGameStartTime(new Date());
    chickenX.setValue(SCREEN_WIDTH / 2 - CHICKEN_SIZE / 2);
    chickenXPosition.current = SCREEN_WIDTH / 2 - CHICKEN_SIZE / 2;
    
    // Start timer
    timerRef.current = setInterval(() => {
      setTimeSpent((prev) => {
        const newTime = prev + 1;
        // Update XP: 30 seconds = 1 XP, minus 10 XP per rock
        const xpFromTime = Math.floor(newTime / 30);
        const xpPenalty = rocksCaught * 10;
        const xpGained = Math.max(0, xpFromTime - xpPenalty);
        setCurrentXP(xpGained);
        return newTime;
      });
    }, 1000);
    
    // Reload total eggs count
    try {
      const saved = await AsyncStorage.getItem(TOTAL_EGGS_KEY);
      if (saved !== null) {
        const count = parseInt(saved, 10);
        setTotalEggs(count);
        totalEggsRef.current = count;
      }
    } catch (error) {
      console.error('Error loading total eggs:', error);
    }
  };

  const stopGame = async () => {
    setGameStarted(false);
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    if (itemSpawnTimerRef.current) clearInterval(itemSpawnTimerRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    setFallingItems([]);

    // Calculate XP: 30 seconds = 1 XP, minus 10 XP per rock
    const xpFromTime = Math.floor(timeSpent / 30);
    const xpPenalty = rocksCaught * 10;
    const xpGained = Math.max(0, xpFromTime - xpPenalty);

    // Save game data
    if (gameStartTime && (eggsCollected > 0 || timeSpent > 0)) {
      try {
        const gameData: GameData = {
          id: `game-${Date.now()}`,
          startTime: gameStartTime.toISOString(),
          timeSpent: timeSpent,
          eggsCaught: eggsCollected,
          xpGained: xpGained,
          timestamp: Date.now(),
        };

        // Load existing game history
        const historyJson = await AsyncStorage.getItem(GAME_HISTORY_KEY);
        let history: GameData[] = [];
        if (historyJson) {
          history = JSON.parse(historyJson);
        }

        // Add new game data
        history.push(gameData);

        // Save updated history
        await AsyncStorage.setItem(GAME_HISTORY_KEY, JSON.stringify(history));

        // Update total XP
        const currentXP = await AsyncStorage.getItem(XP_KEY);
        const currentXPValue = currentXP ? parseInt(currentXP, 10) : 0;
        const newXP = currentXPValue + xpGained;
        await AsyncStorage.setItem(XP_KEY, newXP.toString());
      } catch (error) {
        console.error('Error saving game data:', error);
      }
    }

    // Reset game state
    setTimeSpent(0);
    setRocksCaught(0);
    setGameStartTime(null);
    setCurrentXP(0);
  };

  // Render dashed line
  const renderDashedLine = (x: number, animatedY: Animated.Value) => {
    const dashes = [];
    const totalDashes = Math.ceil(SCREEN_HEIGHT / (DASH_LENGTH + DASH_GAP)) + 2;

    for (let i = -1; i < totalDashes; i++) {
      dashes.push(
        <View
          key={i}
          style={[
            styles.dash,
            {
              left: 0,
              top: i * (DASH_LENGTH + DASH_GAP),
            },
          ]}
        />
      );
    }

    return (
      <Animated.View
        style={[
          styles.dashContainer,
          {
            left: x,
            transform: [
              {
                translateY: animatedY.interpolate({
                  inputRange: [0, DASH_LENGTH + DASH_GAP],
                  outputRange: [0, -(DASH_LENGTH + DASH_GAP)],
                }),
              },
            ],
          },
        ]}
      >
        {dashes.map((dash) => dash)}
      </Animated.View>
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {
            stopGame();
            navigation.goBack();
          }} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Eggs: {eggsCollected}</Text>
            {gameStarted && (
              <>
                <Text style={styles.timerText}>
                  Time: {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}
                </Text>
                <Text style={styles.xpText}>XP: {currentXP}</Text>
              </>
            )}
          </View>
        </View>

        {!gameStarted ? (
          <View style={styles.startContainer}>
            <Text style={styles.startTitle}>Ready to Collect Eggs?</Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>Start Game</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.gameContainer} {...panResponder.panHandlers}>
            {/* Road background */}
            <View style={styles.road} />

            {/* Dashed lines */}
            {renderDashedLine(ROAD_LEFT, leftLineY)}
            {renderDashedLine(ROAD_LEFT + ROAD_WIDTH - 10, rightLineY)}

            {/* Falling items */}
            {fallingItems.map((item) => (
              <Animated.View
                key={item.id}
                style={[
                  styles.fallingItem,
                  {
                    left: item.x,
                    transform: [{ translateY: item.y }],
                  },
                ]}
              >
                <Image
                  source={
                    item.type === 'egg'
                      ? require('@assets/images/egg.png')
                      : require('@assets/images/rock.png')
                  }
                  style={[
                    styles.itemImage,
                    {
                      width: item.type === 'egg' ? EGG_SIZE : ROCK_SIZE,
                      height: item.type === 'egg' ? EGG_SIZE : ROCK_SIZE,
                    },
                  ]}
                  resizeMode="contain"
                />
              </Animated.View>
            ))}

            {/* Chicken */}
            <Animated.View
              style={[
                styles.chicken,
                {
                  left: chickenX,
                  top: CHICKEN_Y,
                  opacity: isStunned ? 0.5 : 1,
                },
              ]}
            >
              <Image
                source={require('@assets/images/chicken.gif')}
                style={styles.chickenImage}
                resizeMode="contain"
              />
            </Animated.View>

            {/* Red overlay when hit */}
            <Animated.View
              style={[
                styles.redOverlay,
                {
                  opacity: redOverlay,
                },
              ]}
            />

            {/* Stop button */}
            <TouchableOpacity style={styles.stopButton} onPress={stopGame}>
              <Text style={styles.stopButtonText}>Stop</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#474a60',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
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
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreText: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#ffcc00',
    fontWeight: 'bold',
  },
  timerText: {
    fontFamily: 'Fredoka',
    fontSize: 14,
    color: '#ffcc00',
    marginTop: 2,
  },
  xpText: {
    fontFamily: 'Fredoka',
    fontSize: 16,
    color: '#4CAF50',
    marginTop: 2,
    fontWeight: 'bold',
  },
  startContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  startTitle: {
    fontFamily: 'Fredoka',
    fontSize: 32,
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#ffcc00',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 20,
  },
  startButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#000',
  },
  gameContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  road: {
    position: 'absolute',
    left: ROAD_LEFT,
    width: ROAD_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: '#6b5d4f', // Country road brown/dirt color
  },
  dashContainer: {
    position: 'absolute',
    width: 10,
    height: SCREEN_HEIGHT * 2,
  },
  dash: {
    position: 'absolute',
    width: 10,
    height: DASH_LENGTH,
    backgroundColor: '#ffd700', // Golden yellow for country road lines
  },
  chicken: {
    position: 'absolute',
    width: CHICKEN_SIZE,
    height: CHICKEN_SIZE,
    zIndex: 10,
  },
  chickenImage: {
    width: CHICKEN_SIZE,
    height: CHICKEN_SIZE,
  },
  fallingItem: {
    position: 'absolute',
    zIndex: 5,
  },
  itemImage: {
    width: EGG_SIZE,
    height: EGG_SIZE,
  },
  redOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
    zIndex: 100,
    pointerEvents: 'none',
  },
  stopButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#ff4444',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 15,
    zIndex: 20,
  },
  stopButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#fff',
  },
});
