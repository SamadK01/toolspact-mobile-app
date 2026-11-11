import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { TOOLS_REGISTRY, CATEGORIES } from '../data/toolsRegistry';
import { ToolItem, ToolCategory } from '../types/tools';
import { SearchBar } from '../components/common/SearchBar';
import { CategoryChip } from '../components/common/CategoryChip';
import { ToolCard } from '../components/common/ToolCard';
import { Icon } from '../components/common/Icon';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, recentTools, favorites, addRecentTool, toggleTheme, isDarkMode } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTools = useMemo(() => {
    return TOOLS_REGISTRY.filter((tool) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.keywords.some((k) => k.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat = selectedCategory === 'all' || tool.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [searchQuery, selectedCategory]);

  const recentToolObjects = useMemo(() => {
    return recentTools
      .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
      .filter((t): t is ToolItem => t !== undefined);
  }, [recentTools]);

  const handleToolPress = (tool: ToolItem) => {
    addRecentTool(tool.id);
    navigation.navigate(tool.screenName, { tool });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      {/* App Branding Top Header */}
      <View style={styles.topHeader}>
        <View>
          <Text style={[styles.brandTitle, { color: theme.textPrimary }]}>ToolsPact</Text>
          <Text style={[styles.brandSubtitle, { color: theme.textSecondary }]}>
            All-in-One Utility Suite
          </Text>
        </View>
        <TouchableOpacity
          onPress={toggleTheme}
          style={[styles.themeToggle, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Icon name={isDarkMode ? 'star' : 'star-filled'} size={20} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      {/* Main Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Category Horizontal Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryChipsContainer}
        >
          <CategoryChip
            label="All Tools"
            isSelected={selectedCategory === 'all'}
            onPress={() => setSelectedCategory('all')}
          />
          {CATEGORIES.map((cat) => (
            <CategoryChip
              key={cat.id}
              label={cat.name}
              isSelected={selectedCategory === cat.id}
              onPress={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollView>

        {/* Recently Used Strip */}
        {recentToolObjects.length > 0 && searchQuery === '' && selectedCategory === 'all' && (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Recently Used</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {recentToolObjects.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  horizontal
                  onPress={() => handleToolPress(tool)}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Tools Grid / List */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            {selectedCategory === 'all'
              ? `All Utilities (${filteredTools.length})`
              : `${CATEGORIES.find((c) => c.id === selectedCategory)?.name} (${filteredTools.length})`}
          </Text>

          {filteredTools.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No tools match your search "{searchQuery}"
              </Text>
            </View>
          ) : (
            filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onPress={() => handleToolPress(tool)} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  categoryChipsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  sectionContainer: {
    marginTop: 18,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  emptyState: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});
