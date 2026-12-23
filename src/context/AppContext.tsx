import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  const [favorites, setFavorites] = useState<string[]>(['smart-image-compressor', 'pdf-suite', 'bg-remover']);
  const [recentTools, setRecentTools] = useState<string[]>(['smart-image-compressor', 'pdf-suite', 'doc-scanner']);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    let active = true;
    const loadPersistedData = async () => {
      const startedAt = Date.now();
      try {
        const [savedTheme, savedFavs, savedRecents, onboardingComplete] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.THEME),
          AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
          AsyncStorage.getItem(STORAGE_KEYS.RECENTS),
          AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING),
        ]);
        if (!active) return;
        if (savedTheme !== null) setIsDarkMode(savedTheme === 'dark');
        if (savedFavs) setFavorites(JSON.parse(savedFavs));
        if (savedRecents) setRecentTools(JSON.parse(savedRecents));
        setHasCompletedOnboarding(onboardingComplete === 'true');
      } catch (e) {
        console.warn('Failed to load persisted data:', e);
      } finally {
        const remaining = Math.max(0, 750 - (Date.now() - startedAt));
        setTimeout(() => {
          if (active) setIsLoading(false);
        }, remaining);
      }
    };
    loadPersistedData();
    return () => {
      active = false;
    };
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasCompletedOnboarding(true);
    AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING, 'true').catch(() => undefined);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      AsyncStorage.setItem(STORAGE_KEYS.THEME, next ? 'dark' : 'light').catch(() => undefined);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId];
      AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated)).catch(() => undefined);
      return updated;
    });
  }, []);

  const isFavorite = useCallback((toolId: string) => favorites.includes(toolId), [favorites]);

  const addRecentTool = useCallback((toolId: string) => {
    setRecentTools((prev) => {
      const updated = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 8);
      AsyncStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(updated)).catch(() => undefined);
      return updated;
    });
  }, []);

  const theme = isDarkMode ? darkTheme : lightTheme;

  const value = useMemo(
    () => ({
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
    }),
    [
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
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
