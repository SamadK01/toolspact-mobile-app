import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ToolItem } from '../../types/tools';
import { useApp } from '../../context/AppContext';
import { categoryColors } from '../../theme/colors';
import { Icon } from './Icon';

interface ToolCardProps {
  tool: ToolItem;
  onPress: () => void;
  horizontal?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onPress, horizontal = false }) => {
  const { theme, isFavorite, toggleFavorite } = useApp();
  const catColor = categoryColors[tool.category] || categoryColors['dev-tools'];
  const favorite = isFavorite(tool.id);

  if (horizontal) {
    return (
      <TouchableOpacity
        style={[
          styles.horizontalContainer,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, { backgroundColor: catColor.bg }]}>
          <Icon name={tool.iconName} size={22} color="#FFFFFF" />
        </View>
        <View style={styles.horizontalTextWrapper}>
          <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
            {tool.shortName}
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={1}>
            {tool.description}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconWrapper, { backgroundColor: catColor.bg }]}>
          <Icon name={tool.iconName} size={22} color="#FFFFFF" />
        </View>
        <TouchableOpacity
          onPress={() => toggleFavorite(tool.id)}
          style={styles.favBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon
            name={favorite ? 'star-filled' : 'star'}
            size={20}
            color={favorite ? '#F59E0B' : theme.textMuted}
          />
        </TouchableOpacity>
      </View>

      <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
        {tool.name}
      </Text>
      <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
        {tool.description}
      </Text>

      {tool.isPopular && (
        <View style={[styles.badge, { backgroundColor: theme.accentLight }]}>
          <Text style={[styles.badgeText, { color: theme.accent }]}>Popular</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    position: 'relative',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBtn: {
    padding: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
    width: 250,
    minHeight: 84,
  },
  horizontalTextWrapper: {
    marginLeft: 12,
    flex: 1,
  },
});
