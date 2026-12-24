import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { ADS_ENABLED, getBannerAdUnitId } from '../../config/adsConfig';
import { isAdsReady, subscribeAdsReady } from '../../utils/adManager';
import { useApp } from '../../context/AppContext';

interface AdBannerProps {
  /** Optional vertical margin around the banner slot */
  marginVertical?: number;
}

/**
 * Smooth, non-intrusive Adaptive Banner Ad.
 * - Collapses cleanly (0 height) while loading or offline so there are never empty gaps.
 * - Framed cleanly away from navigation buttons to prevent accidental clicks.
 */
export const AdBanner: React.FC<AdBannerProps> = ({ marginVertical = 10 }) => {
  const { theme } = useApp();
  const [adsReady, setAdsReady] = useState<boolean>(isAdsReady);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    return subscribeAdsReady((ready) => {
      setAdsReady(ready);
      if (ready) setFailed(false);
    });
  }, []);

  if (!ADS_ENABLED || !adsReady || failed) {
    return null;
  }

  return (
    <View
      style={[
        styles.wrapper,
        loaded
          ? [
              styles.loadedWrapper,
              {
                marginVertical,
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]
          : styles.hiddenWrapper,
      ]}
    >
      <BannerAd
        unitId={getBannerAdUnitId()}
        size={BannerAdSize.BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: false,
        }}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => {
          setLoaded(false);
          setFailed(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hiddenWrapper: {
    height: 0,
    opacity: 0,
  },
  loadedWrapper: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 4,
  },
});
