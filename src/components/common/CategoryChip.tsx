import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../../context/AppContext';

interface CategoryChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({ label, isSelected, onPress }) => {
  const { theme } = useApp();

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        isSelected
          ? { backgroundColor: theme.accent }
          : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.text,
          isSelected ? { color: '#FFFFFF', fontWeight: '700' } : { color: theme.textSecondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  text: {
    fontSize: 13,
    fontWeight: '500',
  },
});
