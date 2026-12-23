import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../../context/AppContext';
import { Icon } from './Icon';

interface StepIndicatorProps {
  steps: [string, string, string];
  currentStep: 1 | 2 | 3;
}

export const StepIndicator: React.FC<StepIndicatorProps> = React.memo(({ steps, currentStep }) => {
  const { theme } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
      {steps.map((label, idx) => {
        const stepNum = idx + 1;
        const isDone = stepNum < currentStep;
        const isActive = stepNum === currentStep;
        return (
          <React.Fragment key={label}>
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.dot,
                  isDone
                    ? { backgroundColor: theme.success }
                    : isActive
                    ? { backgroundColor: theme.accent }
                    : { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 },
                ]}
              >
                {isDone ? (
                  <Icon name="check" size={11} color="#FFFFFF" />
                ) : (
                  <Text
                    style={[
                      styles.dotText,
                      { color: isActive ? '#FFFFFF' : theme.textMuted },
                    ]}
                    maxFontSizeMultiplier={1.1}
                  >
                    {stepNum}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  { color: isActive ? theme.textPrimary : isDone ? theme.success : theme.textMuted },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                maxFontSizeMultiplier={1.1}
              >
                {label}
              </Text>
            </View>
            {idx < 2 && (
              <View
                style={[
                  styles.connector,
                  { backgroundColor: isDone ? theme.success : theme.border },
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 13,
    borderWidth: 1,
    marginBottom: 14,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 6,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dotText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  label: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  connector: {
    height: 1.5,
    flex: 1,
    marginHorizontal: 6,
    minWidth: 10,
    borderRadius: 1,
  },
});
