import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Icon } from './Icon';

interface GradientBadgeProps {
  iconName: string;
  colors: [string, string];
  size?: number;
  iconSize?: number;
  borderRadius?: number;
}

export const GradientBadge: React.FC<GradientBadgeProps> = React.memo(
  ({ iconName, colors, size = 44, iconSize = 21, borderRadius = 13 }) => {
    const gradId = `gb_${colors[0].replace('#', '')}_${colors[1].replace('#', '')}`;

    return (
      <View style={[styles.wrap, { width: size, height: size, borderRadius }]}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors[0]} stopOpacity="1" />
              <Stop offset="1" stopColor={colors[1]} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={size} height={size} rx={borderRadius} ry={borderRadius} fill={`url(#${gradId})`} />
          <Rect
            x="0.5"
            y="0.5"
            width={size - 1}
            height={size - 1}
            rx={borderRadius}
            ry={borderRadius}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
          />
        </Svg>
        <Icon name={iconName} size={iconSize} color="#FFFFFF" />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
});
