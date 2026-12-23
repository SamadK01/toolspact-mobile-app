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
  cardWidth?: number;
}

export const ToolCard: React.FC<ToolCardProps> = React.memo(
  ({ tool, onPress, horizontal = false, cardWidth = 192 }) => {
    const { theme, isFavorite, toggleFavorite } = useApp();
    const catColor = categoryColors[tool.category] || categoryColors['dev-tools'];
    const favorite = isFavorite(tool.id);

    if (horizontal) {
      return (
        <TouchableOpacity
          style={[
            styles.horizontalContainer,
            { backgroundColor: theme.card, borderColor: theme.border, width: cardWidth },
          ]}
          onPress={onPress}
          activeOpacity={0.75}
        >
          <View style={[styles.miniIconWrapper, { backgroundColor: catColor.bg }]}>
            <Icon name={tool.iconName} size={19} color="#FFFFFF" />
          </View>
          <View style={styles.horizontalTextWrapper}>
            <Text
              style={[styles.horizontalTitle, { color: theme.textPrimary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              maxFontSizeMultiplier={1.15}
            >
              {tool.shortName}
            </Text>
            <Text
              style={[styles.horizontalMeta, { color: theme.textSecondary }]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
            >
              {tool.requiresInternet ? 'Online Engine' : 'Offline Ready'}
            </Text>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={[styles.rowCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <View style={[styles.iconWrapper, { backgroundColor: catColor.bg }]}>
          <Icon name={tool.iconName} size={22} color="#FFFFFF" />
        </View>

        <View style={styles.rowBody}>
          <Text
            style={[styles.title, { color: theme.textPrimary }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
          >
            {tool.name}
          </Text>
          <Text
            style={[styles.description, { color: theme.textSecondary }]}
            numberOfLines={2}
            maxFontSizeMultiplier={1.15}
          >
            {tool.description}
          </Text>
          <View style={styles.metaRow}>
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: tool.requiresInternet
                    ? 'rgba(59, 130, 246, 0.14)'
                    : 'rgba(16, 185, 129, 0.14)',
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: tool.requiresInternet ? theme.info : theme.success },
                ]}
                maxFontSizeMultiplier={1.1}
              >
                {tool.requiresInternet ? 'Web Engine' : '100% Offline'}
              </Text>
            </View>
            {tool.isPopular && (
              <View style={[styles.pill, { backgroundColor: theme.accentLight }]}>
                <Text style={[styles.pillText, { color: theme.accent }]} maxFontSizeMultiplier={1.1}>
                  Popular
                </Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={() => toggleFavorite(tool.id)}
          style={styles.favBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Icon
            name={favorite ? 'star-filled' : 'star'}
            size={19}
            color={favorite ? '#F59E0B' : theme.textMuted}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }
);

const styles = StyleSheet.create({
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 15,
    borderWidth: 1,
    marginBottom: 10,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    marginRight: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  description: {
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 7,
  },
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  favBtn: {
    padding: 6,
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
  },
  miniIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  horizontalTextWrapper: {
    marginLeft: 10,
    flex: 1,
    minWidth: 0,
  },
  horizontalTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  horizontalMeta: {
    fontSize: 11,
    marginTop: 2,
  },
});
