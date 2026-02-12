import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Switch,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { BlurView } from "@react-native-community/blur";

type Props = {
  navigation: any;
};

const SETTINGS_KEYS = {
  MUSIC: 'settings_music',
  SOUNDS: 'settings_sounds',
  VIBRATION: 'settings_vibration',
};

export default function SettingsScreen({ navigation }: Props) {
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [soundsEnabled, setSoundsEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  // Load settings when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      const loadSettings = async () => {
        try {
          const [music, sounds, vibration] = await Promise.all([
            AsyncStorage.getItem(SETTINGS_KEYS.MUSIC),
            AsyncStorage.getItem(SETTINGS_KEYS.SOUNDS),
            AsyncStorage.getItem(SETTINGS_KEYS.VIBRATION),
          ]);

          if (music !== null) {
            setMusicEnabled(music === 'true');
          }
          if (sounds !== null) {
            setSoundsEnabled(sounds === 'true');
          }
          if (vibration !== null) {
            setVibrationEnabled(vibration === 'true');
          }
        } catch (error) {
          console.error('Error loading settings:', error);
        }
      };

      loadSettings();
    }, [])
  );

  const toggleMusic = async (value: boolean) => {
    setMusicEnabled(value);
    await AsyncStorage.setItem(SETTINGS_KEYS.MUSIC, value.toString());
  };

  const toggleSounds = async (value: boolean) => {
    setSoundsEnabled(value);
    await AsyncStorage.setItem(SETTINGS_KEYS.SOUNDS, value.toString());
  };

  const toggleVibration = async (value: boolean) => {
    setVibrationEnabled(value);
    await AsyncStorage.setItem(SETTINGS_KEYS.VIBRATION, value.toString());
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
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.title}>Settings</Text>

            {/* Audio Settings */}
            <View style={styles.settingsSection}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <Text style={styles.sectionTitle}>Audio</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Music</Text>
                  <Text style={styles.settingDescription}>Background music</Text>
                </View>
                <Switch
                  value={musicEnabled}
                  onValueChange={toggleMusic}
                  trackColor={{ false: '#767577', true: '#4CAF50' }}
                  thumbColor={musicEnabled ? '#fff' : '#f4f3f4'}
                  ios_backgroundColor="#3e3e3e"
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Sounds</Text>
                  <Text style={styles.settingDescription}>Game sound effects</Text>
                </View>
                <Switch
                  value={soundsEnabled}
                  onValueChange={toggleSounds}
                  trackColor={{ false: '#767577', true: '#4CAF50' }}
                  thumbColor={soundsEnabled ? '#fff' : '#f4f3f4'}
                  ios_backgroundColor="#3e3e3e"
                />
              </View>
            </View>

            {/* Device Settings */}
            <View style={styles.settingsSection}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <Text style={styles.sectionTitle}>Device</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Vibration</Text>
                  <Text style={styles.settingDescription}>Haptic feedback</Text>
                </View>
                <Switch
                  value={vibrationEnabled}
                  onValueChange={toggleVibration}
                  trackColor={{ false: '#767577', true: '#4CAF50' }}
                  thumbColor={vibrationEnabled ? '#fff' : '#f4f3f4'}
                  ios_backgroundColor="#3e3e3e"
                />
              </View>
            </View>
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
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 20,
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
  settingsSection: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    width: '100%',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    position: 'relative'
  },
  sectionTitle: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#fff',
    marginBottom: 15,
    fontWeight: 'bold',
  },
  absolute: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  settingInfo: {
    flex: 1,
    marginRight: 15,
  },
  settingLabel: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#fff',
    marginBottom: 4,
    fontWeight: 'bold',
  },
  settingDescription: {
    fontFamily: 'Fredoka',
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
});

