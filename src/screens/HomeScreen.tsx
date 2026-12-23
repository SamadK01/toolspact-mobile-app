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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { TOOLS_REGISTRY, CATEGORIES } from '../data/toolsRegistry';
import { categoryColors } from '../theme/colors';
import { ToolItem } from '../types/tools';
import { SearchBar } from '../components/common/SearchBar';
import { CategoryChip } from '../components/common/CategoryChip';
import { ToolCard } from '../components/common/ToolCard';
import { GradientBadge } from '../components/common/GradientBadge';
import { PressableScale } from '../components/common/PressableScale';
import { Icon } from '../components/common/Icon';
import { AdBanner } from '../components/common/AdBanner';

const QUICK_TOOL_IDS = ['smart-image-compressor', 'pdf-suite', 'bg-remover', 'doc-scanner'];
const PAGE_SIZE = 8;

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, recentTools, addRecentTool, toggleTheme, isDarkMode } = useApp();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const horizontalPadding = width < 360 ? 14 : 18;
  const recentCardWidth = Math.min(Math.max(Math.round(width * 0.5), 188), 236);
  const offlineCount = useMemo(() => TOOLS_REGISTRY.filter((t) => !t.requiresInternet).length, []);
  const onlineCount = TOOLS_REGISTRY.length - offlineCount;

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

    if (q === '' && selectedCategory === 'all') {
      return [...list].sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)));
    }
    return list;
  }, [searchQuery, selectedCategory]);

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
      }, 150);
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
          <PressableScale
            key={tool.id}
            containerStyle={styles.quickSlot}
            style={[
              styles.quickCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                shadowColor: theme.shadowColor,
              },
            ]}
            onPress={() => handleToolPress(tool)}
          >
            <View style={styles.quickTopRow}>
              <GradientBadge
                iconName={tool.iconName}
                colors={catColor.gradient}
                size={40}
                iconSize={19}
                borderRadius={12}
              />
              <Icon name="arrow-right" size={15} color={theme.textMuted} />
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
            <Text style={[styles.quickSub, { color: theme.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.1}>
              {tool.requiresInternet ? 'AI / Web Engine' : '100% Offline'}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );

  const listHeader = (
    <View style={styles.maxWidthWrap}>
      {/* Category Filter Pills */}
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

      {/* Bento Quick Actions 2x2 */}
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

      {/* Recently Used Strip */}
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

      {/* Non-intrusive Adaptive Banner Ad (collapses to 0 height if offline/unloaded) */}
      <View style={{ paddingHorizontal: horizontalPadding }}>
        <AdBanner marginVertical={12} />
      </View>

      {/* All Tools Section Title */}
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
        All {filteredTools.length} tools loaded · Private by design
      </Text>
    </View>
  ) : undefined;

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Premium Compact Hero Header */}
      <View style={[styles.heroOuter, { paddingHorizontal: horizontalPadding }]}>
        <View style={[styles.heroCard, { borderColor: theme.border }]}>
          <Svg
            style={StyleSheet.absoluteFill}
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={theme.heroStart} stopOpacity="1" />
                <Stop offset="1" stopColor={theme.heroEnd} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100" height="100" fill="url(#heroGrad)" />
          </Svg>

          <View style={styles.heroInner}>
            <View style={styles.heroTopRow}>
              <View style={styles.brandRow}>
                <GradientBadge
                  iconName="grid"
                  colors={[theme.accent, theme.accentEnd]}
                  size={40}
                  iconSize={19}
                  borderRadius={12}
                />
                <View style={styles.brandWrap}>
                  <Text style={[styles.brandTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
                    ToolsPact
                  </Text>
                  <Text
                    style={[styles.brandSubtitle, { color: theme.textSecondary }]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.1}
                  >
                    Private Pocket Utility Suite
                  </Text>
                </View>
              </View>

              <PressableScale
                onPress={toggleTheme}
                accessibilityLabel={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                style={[styles.themeToggle, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Icon name={isDarkMode ? 'sun' : 'moon'} size={18} color={theme.textPrimary} />
              </PressableScale>
            </View>

            <View style={styles.heroStatsRow}>
              <View style={[styles.statBadge, { backgroundColor: theme.accentLight }]}>
                <Text style={[styles.statText, { color: theme.accent }]} maxFontSizeMultiplier={1.1}>
                  {TOOLS_REGISTRY.length} Tools
                </Text>
              </View>
              <View style={[styles.statBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                <Text style={[styles.statText, { color: theme.success }]} maxFontSizeMultiplier={1.1}>
                  {offlineCount} Offline
                </Text>
              </View>
              <View style={[styles.statBadge, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                <Text style={[styles.statText, { color: theme.info }]} maxFontSizeMultiplier={1.1}>
                  {onlineCount} AI & Web
                </Text>
              </View>
            </View>
          </View>
        </View>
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
        contentContainerStyle={{ paddingBottom: 24 }}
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
  heroOuter: {
    paddingTop: 10,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  heroCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInner: {
    padding: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  brandWrap: { marginLeft: 11, flex: 1, minWidth: 0 },
  brandTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  brandSubtitle: { fontSize: 12, marginTop: 1 },
  themeToggle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    flexShrink: 0,
  },
  heroStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 11,
  },
  statBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statText: {
    fontSize: 11,
    fontWeight: '700',
  },
  categoryChipsContainer: { paddingVertical: 4 },
  sectionContainer: { marginTop: 15 },
  sectionTitle: { fontSize: 15.5, fontWeight: '700', marginBottom: 10, letterSpacing: -0.2 },
  quickGridWrap: { gap: 10 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickSlot: { flex: 1, minWidth: 0 },
  quickCard: {
    width: '100%',
    borderRadius: 17,
    borderWidth: 1,
    padding: 13,
    elevation: 2,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  quickTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  quickTitle: { fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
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
  footerEndText: { fontSize: 11.5 },
  emptyState: { paddingVertical: 40, alignItems: 'center', paddingHorizontal: 20 },
  emptyText: { fontSize: 14, marginBottom: 14, textAlign: 'center' },
  clearFilterBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  clearFilterText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
