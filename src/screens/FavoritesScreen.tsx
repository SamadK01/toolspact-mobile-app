import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { ToolCard } from '../components/common/ToolCard';
import { ToolItem } from '../types/tools';
import { Icon } from '../components/common/Icon';

export const FavoritesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, favorites, addRecentTool } = useApp();

  const favoriteTools = useMemo(() => {
    return favorites
      .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
      .filter((t): t is ToolItem => t !== undefined);
  }, [favorites]);

  const handleToolPress = (tool: ToolItem) => {
    addRecentTool(tool.id);
    navigation.navigate(tool.screenName, { tool });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Favorites</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Your quick access tools ({favoriteTools.length})
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {favoriteTools.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="star" size={48} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Favorites Yet</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Tap the star icon on any tool to save it here for instant 1-tap access.
            </Text>
          </View>
        ) : (
          favoriteTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onPress={() => handleToolPress(tool)} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 30,
    lineHeight: 20,
  },
});
