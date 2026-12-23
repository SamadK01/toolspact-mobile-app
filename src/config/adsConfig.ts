import { Platform } from 'react-native';

/**
 * ToolsPact AdMob Configuration
 *
 * BEFORE PLAY STORE LAUNCH:
 * 1. Replace `android_app_id` in `app.json` with your real AdMob App ID.
 * 2. Paste your real AdMob Ad Unit IDs below into PRODUCTION_AD_UNITS.
 * 3. Set `USE_TEST_ADS` to `false` (in __DEV__, test ads are always forced automatically).
 */
export const USE_TEST_ADS = true;

const TEST_AD_UNITS = {
  banner: Platform.select({
    android: 'ca-app-pub-3940256099942544/9214589741', // Google Adaptive Banner Test ID
    ios: 'ca-app-pub-3940256099942544/2435281174',
    default: 'ca-app-pub-3940256099942544/9214589741',
  })!,
  interstitial: Platform.select({
    android: 'ca-app-pub-3940256099942544/1033173712', // Google Interstitial Test ID
    ios: 'ca-app-pub-3940256099942544/4411468910',
    default: 'ca-app-pub-3940256099942544/1033173712',
  })!,
};

const PRODUCTION_AD_UNITS = {
  banner: Platform.select({
    android: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    ios: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    default: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  })!,
  interstitial: Platform.select({
    android: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    ios: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    default: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  })!,
};

function hasPlaceholderId(id: string): boolean {
  return !id || id.includes('XXXX');
}

export function getBannerAdUnitId(): string {
  if (__DEV__ || USE_TEST_ADS || hasPlaceholderId(PRODUCTION_AD_UNITS.banner)) {
    return TEST_AD_UNITS.banner;
  }
  return PRODUCTION_AD_UNITS.banner;
}

export function getInterstitialAdUnitId(): string {
  if (__DEV__ || USE_TEST_ADS || hasPlaceholderId(PRODUCTION_AD_UNITS.interstitial)) {
    return TEST_AD_UNITS.interstitial;
  }
  return PRODUCTION_AD_UNITS.interstitial;
}

/**
 * Play Store Better Ads Policy safeguards:
 * - Never show interstitial on app launch or back button.
 * - Only show after a completed export/save action.
 * - Require at least MIN_EXPORTS_BETWEEN_ADS completed actions AND COOLDOWN_MS elapsed.
 */
export const INTERSTITIAL_POLICY = {
  MIN_EXPORTS_BETWEEN_ADS: 3,
  COOLDOWN_MS: 90_000, // 90 seconds minimum between full-screen ads
};
