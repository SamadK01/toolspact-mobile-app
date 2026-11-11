import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { CATEGORIES, TOOLS_REGISTRY } from '../data/toolsRegistry';
import { categoryColors } from '../theme/colors';
import { Icon } from '../components/common/Icon';
import { ToolCard } from '../components/common/ToolCard';
import { ToolItem } from '../types/tools';

export const CategoriesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, addRecentTool } = useApp();

  const handleToolPress = (tool: ToolItem) => {
    addRecentTool(tool.id);
    navigation.navigate(tool.screenName, { tool });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Categories</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Browse all utility suites
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {CATEGORIES.map((cat) => {
          const toolsInCat = TOOLS_REGISTRY.filter((t) => t.category === cat.id);
          const catColor = categoryColors[cat.id] || categoryColors['dev-tools'];

          return (
            <View key={cat.id} style={styles.categoryBlock}>
              <View style={styles.categoryHeader}>
                <View style={[styles.iconCircle, { backgroundColor: catColor.bg }]}>
                  <Icon name={cat.iconName} size={20} color="#FFFFFF" />
                </View>
                <View style={styles.catTitleWrapper}>
                  <Text style={[styles.catName, { color: theme.textPrimary }]}>{cat.name}</Text>
                  <Text style={[styles.catCount, { color: theme.textSecondary }]}>
                    {toolsInCat.length} Tools available
                  </Text>
                </View>
              </View>

              {toolsInCat.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onPress={() => handleToolPress(tool)} />
              ))}
            </View>
          );
        })}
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
    paddingBottom: 24,
  },
  categoryBlock: {
    marginTop: 18,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTitleWrapper: {
    marginLeft: 12,
  },
  catName: {
    fontSize: 18,
    fontWeight: '700',
  },
  catCount: {
    fontSize: 12,
    marginTop: 1,
  },
});
