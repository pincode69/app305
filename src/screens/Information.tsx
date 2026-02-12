import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from "@react-native-community/blur";

type Props = {
  navigation: any;
};

export default function InformationScreen({ navigation }: Props) {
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
            <Text style={styles.title}>Information</Text>

            <View style={styles.section}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <Text style={styles.sectionTitle}>How to Play</Text>
              <Text style={styles.sectionText}>
                Help your chicken run around the farm and collect eggs! Tap to make your chicken jump and avoid obstacles. Collect as many eggs as possible to earn coins.
              </Text>
            </View>

            <View style={styles.section}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <Text style={styles.sectionTitle}>Earning Coins</Text>
              <Text style={styles.sectionText}>
                Collect eggs during gameplay and sell them to earn coins. Use your coins to upgrade your farm and unlock new features in the shop.
              </Text>
            </View>

            <View style={styles.section}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <Text style={styles.sectionTitle}>Daily Bonus</Text>
              <Text style={styles.sectionText}>
                Don't forget to claim your daily bonus! Come back every day to get free coins and boost your farm.
              </Text>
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
  section: {
    marginBottom: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    position: 'relative',
  },
  absolute: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  sectionTitle: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#ffcc00',
    marginBottom: 12,
  },
  sectionText: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#fff',
    lineHeight: 26,
  },
});

