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
}

const STORAGE_KEYS = {
  THEME: '@toolspact_theme',
  FAVORITES: '@toolspact_favorites',
  RECENTS: '@toolspact_recents',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [favorites, setFavorites] = useState<string[]>(['json-formatter', 'pdf-suite', 'smart-image-compressor']);
  const [recentTools, setRecentTools] = useState<string[]>(['json-formatter', 'base64', 'hash-generator']);

  useEffect(() => {
    loadPersistedData();
  }, []);

  const loadPersistedData = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      if (savedTheme !== null) {
        setIsDarkMode(savedTheme === 'dark');
      }

      const savedFavs = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
      if (savedFavs) {
        setFavorites(JSON.parse(savedFavs));
      }

      const savedRecents = await AsyncStorage.getItem(STORAGE_KEYS.RECENTS);
      if (savedRecents) {
        setRecentTools(JSON.parse(savedRecents));
      }
    } catch (e) {
      console.warn('Failed to load persisted data:', e);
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
