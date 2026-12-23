import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { TOOLS_REGISTRY, CATEGORIES } from '../data/toolsRegistry';
import { categoryColors } from '../theme/colors';
import { ToolItem } from '../types/tools';
import { SearchBar } from '../components/common/SearchBar';
import { CategoryChip } from '../components/common/CategoryChip';
import { ToolCard } from '../components/common/ToolCard';
import { Icon } from '../components/common/Icon';

const QUICK_TOOL_IDS = ['smart-image-compressor', 'pdf-suite', 'bg-remover', 'doc-scanner'];
const PAGE_SIZE = 8;

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, recentTools, addRecentTool, toggleTheme, isDarkMode } = useApp();
  const { width } = useWindowDimensions();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const horizontalPadding = width < 360 ? 14 : 20;
  const recentCardWidth = Math.min(Math.max(Math.round(width * 0.5), 188), 236);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = TOOLS_REGISTRY.filter((tool) => {
      const matchesSearch =
        q === '' ||
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q));
      const matchesCat = selectedCategory === 'all' || tool.category === selectedCategory;
      return matchesSearch && matchesCat;
    });

    // Surface most useful popular tools first when browsing All
    if (q === '' && selectedCategory === 'all') {
      return [...list].sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)));
    }
    return list;
  }, [searchQuery, selectedCategory]);

  // Reset pagination whenever filter/search changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    setIsLoadingMore(false);
  }, [searchQuery, selectedCategory]);

  const paginatedTools = useMemo(
    () => filteredTools.slice(0, visibleCount),
    [filteredTools, visibleCount]
  );

  const hasMore = visibleCount < filteredTools.length;

  const handleLoadMore = useCallback(() => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    requestAnimationFrame(() => {
      setTimeout(() => {
        setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredTools.length));
        setIsLoadingMore(false);
      }, 160);
    });
  }, [hasMore, isLoadingMore, filteredTools.length]);

  const recentToolObjects = useMemo(
    () =>
      recentTools
        .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
        .filter((t): t is ToolItem => t !== undefined),
    [recentTools]
  );

  const quickTools = useMemo(
    () =>
      QUICK_TOOL_IDS.map((id) => TOOLS_REGISTRY.find((t) => t.id === id)).filter(
        (t): t is ToolItem => t !== undefined
      ),
    []
  );

  const handleToolPress = useCallback(
    (tool: ToolItem) => {
      addRecentTool(tool.id);
      navigation.navigate(tool.screenName, { tool });
    },
    [addRecentTool, navigation]
  );

  const renderTool = useCallback(
    ({ item }: { item: ToolItem }) => (
      <View style={[styles.listItemWrap, { paddingHorizontal: horizontalPadding }]}>
        <ToolCard tool={item} onPress={() => handleToolPress(item)} />
      </View>
    ),
    [handleToolPress, horizontalPadding]
  );

  const showHomeHighlights = searchQuery.trim() === '' && selectedCategory === 'all';

  const renderQuickPair = (pair: ToolItem[]) => (
    <View style={styles.quickRow}>
      {pair.map((tool) => {
        const catColor = categoryColors[tool.category] || categoryColors['dev-tools'];
        return (
          <TouchableOpacity
            key={tool.id}
            style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => handleToolPress(tool)}
            activeOpacity={0.75}
          >
            <View style={[styles.quickIcon, { backgroundColor: catColor.bg }]}>
              <Icon name={tool.iconName} size={20} color="#FFFFFF" />
            </View>
            <Text
              style={[styles.quickTitle, { color: theme.textPrimary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              maxFontSizeMultiplier={1.2}
            >
              {tool.shortName}
            </Text>
            <Text style={[styles.quickSub, { color: theme.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {tool.requiresInternet ? 'AI / Web' : '100% Offline'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const listHeader = (
    <View style={styles.maxWidthWrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.categoryChipsContainer, { paddingHorizontal: horizontalPadding }]}
      >
        <CategoryChip
          label="All"
          isSelected={selectedCategory === 'all'}
          onPress={() => setSelectedCategory('all')}
        />
        {CATEGORIES.map((cat) => (
          <CategoryChip
            key={cat.id}
            label={cat.shortName || cat.name}
            isSelected={selectedCategory === cat.id}
            onPress={() => setSelectedCategory(cat.id)}
          />
        ))}
      </ScrollView>

      {showHomeHighlights && (
        <View style={[styles.sectionContainer, { paddingHorizontal: horizontalPadding }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
            Quick Actions
          </Text>
          <View style={styles.quickGridWrap}>
            {renderQuickPair(quickTools.slice(0, 2))}
            {renderQuickPair(quickTools.slice(2, 4))}
          </View>
        </View>
      )}

      {showHomeHighlights && recentToolObjects.length > 0 && (
        <View style={[styles.sectionContainer, { paddingHorizontal: horizontalPadding }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
            Recently Used
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {recentToolObjects.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                horizontal
                cardWidth={recentCardWidth}
                onPress={() => handleToolPress(tool)}
              />
            ))}
          </ScrollView>
        </View>
      )}

      <View style={[styles.sectionContainer, styles.listTitleRow, { paddingHorizontal: horizontalPadding }]}>
        <Text
          style={[styles.sectionTitle, { color: theme.textPrimary, marginBottom: 0, flexShrink: 1 }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
        >
          {selectedCategory === 'all'
            ? `All Tools (${filteredTools.length})`
            : `${CATEGORIES.find((c) => c.id === selectedCategory)?.name} (${filteredTools.length})`}
        </Text>
        {(selectedCategory !== 'all' || searchQuery.trim() !== '') && (
          <TouchableOpacity
            onPress={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            hitSlop={8}
          >
            <Text style={[styles.resetText, { color: theme.accent }]}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const listFooter = hasMore ? (
    <View style={styles.footerLoader}>
      <ActivityIndicator size="small" color={theme.accent} />
      <Text style={[styles.footerLoaderText, { color: theme.textSecondary }]}>
        Loading more tools ({paginatedTools.length}/{filteredTools.length})...
      </Text>
    </View>
  ) : filteredTools.length > 0 ? (
    <View style={styles.footerEnd}>
      <Text style={[styles.footerEndText, { color: theme.textMuted }]}>
        Showing all {filteredTools.length} tools
      </Text>
    </View>
  ) : undefined;

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.topHeader, { paddingHorizontal: horizontalPadding }]}>
        <View style={styles.brandWrap}>
          <Text style={[styles.brandTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
            ToolsPact
          </Text>
          <Text
            style={[styles.brandSubtitle, { color: theme.textSecondary }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.15}
          >
            24 Everyday Tools · Fast & Private
          </Text>
        </View>
        <TouchableOpacity
          onPress={toggleTheme}
          accessibilityLabel={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          style={[styles.themeToggle, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Icon name={isDarkMode ? 'sun' : 'moon'} size={20} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      <FlatList
        data={paginatedTools}
        keyExtractor={(item) => item.id}
        renderItem={renderTool}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              No tools match "{searchQuery}"
            </Text>
            <TouchableOpacity
              style={[styles.clearFilterBtn, { backgroundColor: theme.accent }]}
              onPress={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              <Text style={styles.clearFilterText}>Show All Tools</Text>
            </TouchableOpacity>
          </View>
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.35}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews
        contentContainerStyle={styles.scrollContent}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={5}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  maxWidthWrap: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  topHeader: {
    paddingTop: 12,
    paddingBottom: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  brandWrap: { flex: 1, marginRight: 12 },
  brandTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  brandSubtitle: { fontSize: 12.5, marginTop: 2 },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    flexShrink: 0,
  },
  scrollContent: { paddingBottom: 24 },
  categoryChipsContainer: { paddingVertical: 4 },
  sectionContainer: { marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  quickGridWrap: { gap: 10 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1,
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
    minWidth: 0,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickTitle: { fontSize: 14, fontWeight: '700' },
  quickSub: { fontSize: 11.5, marginTop: 2 },
  listTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  resetText: { fontSize: 13, fontWeight: '700', marginLeft: 8 },
  listItemWrap: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  footerLoaderText: { fontSize: 12.5, fontWeight: '600' },
  footerEnd: { alignItems: 'center', paddingVertical: 14 },
  footerEndText: { fontSize: 12 },
  emptyState: { paddingVertical: 40, alignItems: 'center', paddingHorizontal: 20 },
  emptyText: { fontSize: 14, marginBottom: 14, textAlign: 'center' },
  clearFilterBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  clearFilterText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
