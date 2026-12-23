import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useApp } from '../../context/AppContext';
import { Icon } from './Icon';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search tools (PDF, Image, JSON, AI)...',
}) => {
  const { theme } = useApp();
  const { width } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  const horizontalMargin = width < 360 ? 14 : 18;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.card,
          borderColor: focused ? theme.accent : theme.border,
          marginHorizontal: horizontalMargin,
          shadowColor: theme.shadowColor,
        },
      ]}
    >
      <Icon name="search" size={18} color={focused ? theme.accent : theme.textMuted} />
      <TextInput
        style={[styles.input, { color: theme.textPrimary }]}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn} hitSlop={8}>
          <Icon name="clear" size={16} color={theme.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    marginTop: 10,
    marginBottom: 8,
    width: undefined,
    maxWidth: 644,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
  },
});
