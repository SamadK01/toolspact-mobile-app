import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { Icon } from './Icon';

export interface ToastPayload {
  title: string;
  message?: string;
  type?: 'success' | 'error' | 'info';
  actionLabel?: string;
  onAction?: () => void;
}

type Listener = (payload: ToastPayload) => void;
let activeListener: Listener | null = null;

export function showAppToast(payload: ToastPayload): void {
  if (activeListener) {
    activeListener(payload);
  }
}

export const ToastOverlay: React.FC = () => {
  const { theme } = useApp();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const translateY = useRef(new Animated.Value(120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    Animated.parallel([
      Animated.timing(translateY, { toValue: 120, duration: 200, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(() => setToast(null));
  };

  useEffect(() => {
    activeListener = (payload: ToastPayload) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast(payload);
      translateY.setValue(90);
      opacity.setValue(0);
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, speed: 20, bounciness: 6 }),
        Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();

      timerRef.current = setTimeout(() => {
        dismiss();
      }, 3600);
    };

    return () => {
      activeListener = null;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!toast) return null;

  const toneColor =
    toast.type === 'error'
      ? theme.error
      : toast.type === 'info'
      ? theme.info
      : theme.success;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: Math.max(insets.bottom, 12) + 74,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View
        style={[
          styles.toastCard,
          {
            backgroundColor: theme.cardElevated,
            borderColor: toneColor,
            shadowColor: theme.shadowColor,
          },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: toneColor }]}>
          <Icon name={toast.type === 'error' ? 'clear' : 'check'} size={15} color="#FFFFFF" />
        </View>
        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
            {toast.title}
          </Text>
          {Boolean(toast.message) && (
            <Text style={[styles.message, { color: theme.textSecondary }]} numberOfLines={2}>
              {toast.message}
            </Text>
          )}
        </View>
        {toast.actionLabel && toast.onAction && (
          <TouchableOpacity
            onPress={() => {
              const fn = toast.onAction;
              dismiss();
              fn?.();
            }}
            style={[styles.actionBtn, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.actionText}>{toast.actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
  },
  toastCard: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 10,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textWrap: {
    flex: 1,
    marginLeft: 11,
    marginRight: 8,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  message: {
    fontSize: 11.5,
    marginTop: 1,
    lineHeight: 15,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    flexShrink: 0,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
