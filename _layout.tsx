import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from './src/screens/Home';
import InformationScreen from './src/screens/Information';
import GameScreen from './src/screens/Game';
import ShopScreen from './src/screens/Shop';
import TopScoreScreen from './src/screens/TopScore';
import SettingsScreen from './src/screens/Settings';

export type RootStackParamList = {
  Home: undefined;
  Information: undefined;
  Game: undefined;
  Shop: undefined;
  TopScore: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Information" component={InformationScreen} />
        <Stack.Screen
          name="Game"
          component={GameScreen}
          options={{
            gestureEnabled: false,
            fullScreenGestureEnabled: false,
          }}
        />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="TopScore" component={TopScoreScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootNavigator;
