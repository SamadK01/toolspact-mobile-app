import React, { useCallback, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { CATEGORIES, TOOLS_REGISTRY } from '../data/toolsRegistry';
import { categoryColors } from '../theme/colors';
import { ToolCard } from '../components/common/ToolCard';
import { GradientBadge } from '../components/common/GradientBadge';
import { PressableScale } from '../components/common/PressableScale';
import { AdBanner } from '../components/common/AdBanner';
import { CategoryInfo, ToolItem } from '../types/tools';

export const CategoriesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, addRecentTool } = useApp();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [expandedCat, setExpandedCat] = useState<string | null>(CATEGORIES[0].id);
  const horizontalPadding = width < 360 ? 14 : 18;

  const handleToggleCat = useCallback((catId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCat((prev) => (prev === catId ? null : catId));
  }, []);

  const handleToolPress = useCallback(
    (tool: ToolItem) => {
      addRecentTool(tool.id);
      navigation.navigate(tool.screenName, { tool });
    },
    [addRecentTool, navigation]
  );

  const renderCategory = useCallback(
    ({ item: cat }: { item: CategoryInfo }) => {
      const toolsInCat = TOOLS_REGISTRY.filter((t) => t.category === cat.id);
      const catColor = categoryColors[cat.id] || categoryColors['dev-tools'];
      const isOpen = expandedCat === cat.id;

      return (
        <View style={[styles.categoryBlock, { paddingHorizontal: horizontalPadding }]}>
          <PressableScale
            onPress={() => handleToggleCat(cat.id)}
            scaleTo={0.98}
            style={[
              styles.categoryHeaderCard,
              {
                backgroundColor: theme.card,
                borderColor: isOpen ? theme.accent : theme.border,
                shadowColor: theme.shadowColor,
              },
            ]}
          >
            <GradientBadge
              iconName={cat.iconName}
              colors={catColor.gradient}
              size={44}
              iconSize={20}
              borderRadius={13}
            />
            <View style={styles.catTitleWrapper}>
              <Text style={[styles.catName, { color: theme.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {cat.name}
              </Text>
              <Text style={[styles.catDesc, { color: theme.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.15}>
                {cat.description}
              </Text>
            </View>
            <View
              style={[
                styles.countPill,
                { backgroundColor: isOpen ? theme.accent : theme.accentLight },
              ]}
            >
              <Text
                style={[styles.countText, { color: isOpen ? '#FFFFFF' : theme.accent }]}
                maxFontSizeMultiplier={1.1}
              >
                {toolsInCat.length}
              </Text>
            </View>
          </PressableScale>

          {isOpen && (
            <View style={styles.toolsList}>
              {toolsInCat.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onPress={() => handleToolPress(tool)} />
              ))}
            </View>
          )}
        </View>
      );
    },
    [expandedCat, handleToggleCat, handleToolPress, horizontalPadding, theme]
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
          Categories
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.15}>
          7 organized suites · tap any category to explore
        </Text>
      </View>

      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        ListFooterComponent={
          <View style={[styles.footerAdWrap, { paddingHorizontal: horizontalPadding }]}>
            <AdBanner marginVertical={14} />
          </View>
        }
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 12) + 28 }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        initialNumToRender={7}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 14,
    paddingBottom: 8,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  headerTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  categoryBlock: {
    marginTop: 12,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  categoryHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 17,
    borderWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  catTitleWrapper: { marginLeft: 12, flex: 1, minWidth: 0, marginRight: 8 },
  catName: { fontSize: 15.5, fontWeight: '700' },
  catDesc: { fontSize: 12, marginTop: 2 },
  countPill: {
    minWidth: 30,
    height: 26,
    borderRadius: 13,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  countText: { fontSize: 12, fontWeight: '800' },
  toolsList: { marginTop: 10 },
  footerAdWrap: { width: '100%', maxWidth: 680, alignSelf: 'center' },
});
