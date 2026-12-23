import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { ToolCard } from '../components/common/ToolCard';
import { ToolItem } from '../types/tools';
import { Icon } from '../components/common/Icon';

export const FavoritesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, favorites, addRecentTool } = useApp();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = width < 360 ? 14 : 18;

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
        .filter((t): t is ToolItem => t !== undefined),
    [favorites]
  );

  const handleToolPress = useCallback(
    (tool: ToolItem) => {
      addRecentTool(tool.id);
      navigation.navigate(tool.screenName, { tool });
    },
    [addRecentTool, navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: ToolItem }) => (
      <View style={[styles.itemWrap, { paddingHorizontal: horizontalPadding }]}>
        <ToolCard tool={item} onPress={() => handleToolPress(item)} />
      </View>
    ),
    [handleToolPress, horizontalPadding]
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
          Favorites
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.15}>
          Your quick-access tools ({favoriteTools.length})
        </Text>
      </View>

      <FlatList
        data={favoriteTools}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingTop: 6, paddingBottom: Math.max(insets.bottom, 12) + 92 }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="star" size={46} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Favorites Yet</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Tap the star icon on any tool to pin it here for instant 1-tap access.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 14,
    paddingBottom: 10,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  headerTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  scrollContent: { paddingTop: 6, paddingBottom: 24 },
  itemWrap: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 16 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', marginTop: 8, paddingHorizontal: 30, lineHeight: 20 },
});
