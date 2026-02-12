import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RootNavigator from './_layout';
import LaunchScreen from './src/screens/Launch';
// import { MANAGER } from './manager';

function App() {
  const [showLaunch, setShowLaunch] = useState<boolean | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const wasOnLaunch = await AsyncStorage.getItem('wasOnLaunch');
        setShowLaunch(wasOnLaunch !== 'true');
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing app:', error);
        setIsInitialized(true);
      }
    };

    init();
  }, []);

  if (showLaunch === null || !isInitialized) return null;

  if (showLaunch) {
    return <LaunchScreen onStart={() => setShowLaunch(false)} />;
  }

  return (
    <RootNavigator />
    // <MANAGER />
  );
}

export default App;
