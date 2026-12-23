import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { ToastOverlay } from './src/components/common/ToastOverlay';
import { initAds } from './src/utils/adManager';

function AppInner() {
  const { isDarkMode, isLoading, hasCompletedOnboarding } = useApp();

  useEffect(() => {
    initAds().catch(() => undefined);
  }, []);

  if (isLoading) return <SplashScreen />;
  if (!hasCompletedOnboarding) return <OnboardingScreen />;

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <RootNavigator />
      <ToastOverlay />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppInner />
      </AppProvider>
    </SafeAreaProvider>
  );
}
