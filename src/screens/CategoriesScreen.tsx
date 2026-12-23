import React, { useCallback, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { CATEGORIES, TOOLS_REGISTRY } from '../data/toolsRegistry';
import { categoryColors } from '../theme/colors';
import { Icon } from '../components/common/Icon';
import { ToolCard } from '../components/common/ToolCard';
import { CategoryInfo, ToolItem } from '../types/tools';

export const CategoriesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, addRecentTool } = useApp();
  const { width } = useWindowDimensions();
  const [expandedCat, setExpandedCat] = useState<string | null>(CATEGORIES[0].id);
  const horizontalPadding = width < 360 ? 14 : 20;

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
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setExpandedCat(isOpen ? null : cat.id)}
            style={[
              styles.categoryHeaderCard,
              {
                backgroundColor: theme.card,
                borderColor: isOpen ? theme.accent : theme.border,
              },
            ]}
          >
            <View style={[styles.iconCircle, { backgroundColor: catColor.bg }]}>
              <Icon name={cat.iconName} size={20} color="#FFFFFF" />
            </View>
            <View style={styles.catTitleWrapper}>
              <Text style={[styles.catName, { color: theme.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {cat.name}
              </Text>
              <Text style={[styles.catDesc, { color: theme.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.15}>
                {cat.description}
              </Text>
            </View>
            <View style={[styles.countPill, { backgroundColor: theme.accentLight }]}>
              <Text style={[styles.countText, { color: theme.accent }]} maxFontSizeMultiplier={1.1}>
                {toolsInCat.length}
              </Text>
            </View>
          </TouchableOpacity>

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
    [expandedCat, handleToolPress, horizontalPadding, theme]
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]} maxFontSizeMultiplier={1.2}>
          Categories
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.15}>
          Tap any category to open its tools
        </Text>
      </View>

      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        contentContainerStyle={styles.scrollContent}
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
  scrollContent: { paddingBottom: 28 },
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
    borderRadius: 15,
    borderWidth: 1,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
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
});
