import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkTheme, lightTheme, ThemeColors } from '../theme/colors';

interface AppContextType {
  isDarkMode: boolean;
  theme: ThemeColors;
  toggleTheme: () => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recentTools: string[];
  addRecentTool: (toolId: string) => void;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
}

const STORAGE_KEYS = {
  THEME: '@toolspact_theme',
  FAVORITES: '@toolspact_favorites',
  RECENTS: '@toolspact_recents',
  ONBOARDING: '@toolspact_onboarding_complete',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [favorites, setFavorites] = useState<string[]>(['json-formatter', 'pdf-suite', 'smart-image-compressor']);
  const [recentTools, setRecentTools] = useState<string[]>(['json-formatter', 'base64', 'hash-generator']);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    loadPersistedData();
  }, []);

  const loadPersistedData = async () => {
    const startedAt = Date.now();
    try {
      const [savedTheme, savedFavs, savedRecents, onboardingComplete] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.THEME),
        AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
        AsyncStorage.getItem(STORAGE_KEYS.RECENTS),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING),
      ]);
      if (savedTheme !== null) {
        setIsDarkMode(savedTheme === 'dark');
      }

      if (savedFavs) {
        setFavorites(JSON.parse(savedFavs));
      }

      if (savedRecents) {
        setRecentTools(JSON.parse(savedRecents));
      }
      setHasCompletedOnboarding(onboardingComplete === 'true');
    } catch (e) {
      console.warn('Failed to load persisted data:', e);
    } finally {
      const remainingSplashTime = Math.max(0, 1100 - (Date.now() - startedAt));
      setTimeout(() => setIsLoading(false), remainingSplashTime);
    }
  };

  const completeOnboarding = async () => {
    setHasCompletedOnboarding(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING, 'true');
    } catch (e) {
      console.warn('Failed to save onboarding preference:', e);
    }
  };

  const toggleTheme = async () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, nextTheme ? 'dark' : 'light');
    } catch (e) {
      console.warn('Failed to save theme setting:', e);
    }
  };

  const toggleFavorite = async (toolId: string) => {
    const updated = favorites.includes(toolId)
      ? favorites.filter((id) => id !== toolId)
      : [...favorites, toolId];

    setFavorites(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save favorites:', e);
    }
  };

  const isFavorite = (toolId: string) => favorites.includes(toolId);

  const addRecentTool = async (toolId: string) => {
    const filtered = recentTools.filter((id) => id !== toolId);
    const updated = [toolId, ...filtered].slice(0, 10);
    setRecentTools(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save recent tools:', e);
    }
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <AppContext.Provider
      value={{
        isDarkMode,
        theme,
        toggleTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        recentTools,
        addRecentTool,
        isLoading,
        hasCompletedOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
