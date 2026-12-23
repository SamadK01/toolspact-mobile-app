import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ToolItem } from '../../types/tools';
import { useApp } from '../../context/AppContext';
import { categoryColors } from '../../theme/colors';
import { Icon } from './Icon';
import { GradientBadge } from './GradientBadge';
import { PressableScale } from './PressableScale';

interface ToolCardProps {
  tool: ToolItem;
  onPress: () => void;
  horizontal?: boolean;
  cardWidth?: number;
}

export const ToolCard: React.FC<ToolCardProps> = React.memo(
  ({ tool, onPress, horizontal = false, cardWidth = 196 }) => {
    const { theme, isFavorite, toggleFavorite } = useApp();
    const catColor = categoryColors[tool.category] || categoryColors['dev-tools'];
    const favorite = isFavorite(tool.id);

    if (horizontal) {
      return (
        <PressableScale
          onPress={onPress}
          style={[
            styles.horizontalContainer,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              width: cardWidth,
              shadowColor: theme.shadowColor,
            },
          ]}
        >
          <GradientBadge
            iconName={tool.iconName}
            colors={catColor.gradient}
            size={38}
            iconSize={18}
            borderRadius={11}
          />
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
              {tool.requiresInternet ? 'AI / Web' : 'Offline Ready'}
            </Text>
          </View>
        </PressableScale>
      );
    }

    return (
      <PressableScale
        onPress={onPress}
        scaleTo={0.98}
        style={[
          styles.rowCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            shadowColor: theme.shadowColor,
          },
        ]}
      >
        <GradientBadge
          iconName={tool.iconName}
          colors={catColor.gradient}
          size={46}
          iconSize={21}
          borderRadius={14}
        />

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
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: tool.requiresInternet ? theme.info : theme.success },
                ]}
              />
              <Text
                style={[
                  styles.pillText,
                  { color: tool.requiresInternet ? theme.info : theme.success },
                ]}
                maxFontSizeMultiplier={1.1}
              >
                {tool.requiresInternet ? 'Web Engine' : 'Offline'}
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
      </PressableScale>
    );
  }
);

const styles = StyleSheet.create({
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 10,
    elevation: 2,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    marginLeft: 13,
    marginRight: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 7,
    gap: 4,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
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
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 10,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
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
