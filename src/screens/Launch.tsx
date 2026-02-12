import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  onStart: () => void;
};

export default function LaunchScreen({ onStart }: Props) {

  const handleGetStarted = async () => {
    await AsyncStorage.setItem('wasOnLaunch', 'true');
    onStart();
  };

  return (
    <ImageBackground
      source={require('@assets/images/launch-bg.png')}
      style={styles.container}
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.content}>
            <Text style={styles.title}>Chicken Grill & Spicy Roast</Text>

            <Text style={styles.subtitle}>
              Welcome to the farm adventure! Help your chicken run around, collect eggs, and sell them to earn coins and grow your farm.
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
            <Text style={styles.buttonText}>Start Game</Text>
          </TouchableOpacity>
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
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    paddingBottom: 40,
    paddingTop: 40,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  content: {
    alignItems: 'center',
    marginTop: 100,
  },
  title: {
    fontFamily: 'Fredoka',
    fontSize: 42,
    textAlign: 'center',
    color: '#fff',
    marginBottom: 20,
  },
  subtitle: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#fff',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  button: {
    backgroundColor: '#ffcc00',
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#000',
  },
});
