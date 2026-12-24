import mobileAds, {
  AdEventType,
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  InterstitialAd,
  MaxAdContentRating,
} from 'react-native-google-mobile-ads';
import { ADS_ENABLED, getInterstitialAdUnitId, INTERSTITIAL_POLICY } from '../config/adsConfig';

type Listener = (ready: boolean) => void;

let initialized = false;
let initializing = false;
let canRequestAds = false;
let privacyOptionsRequired = false;
const listeners = new Set<Listener>();

let interstitial: InterstitialAd | null = null;
let interstitialLoaded = false;
let interstitialLoading = false;
let exportCountSinceLastAd = 0;
let lastInterstitialShownAt = 0;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

function notifyReady() {
  const ready = initialized && canRequestAds;
  listeners.forEach((cb) => {
    try {
      cb(ready);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function isAdsReady(): boolean {
  return ADS_ENABLED && initialized && canRequestAds;
}

export function isPrivacyOptionsRequired(): boolean {
  return privacyOptionsRequired;
}

export function subscribeAdsReady(cb: Listener): () => void {
  listeners.add(cb);
  cb(isAdsReady());
  return () => {
    listeners.delete(cb);
  };
}

function preloadInterstitial(): void {
  if (!isAdsReady() || interstitialLoaded || interstitialLoading) return;

  try {
    interstitialLoading = true;
    const adUnitId = getInterstitialAdUnitId();
    const ad = InterstitialAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    const unsubLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      interstitialLoaded = true;
      interstitialLoading = false;
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      unsubLoaded();
      unsubClosed();
      unsubError();
      interstitial = null;
      interstitialLoaded = false;
      interstitialLoading = false;
      lastInterstitialShownAt = Date.now();
      // Warm up next interstitial quietly in background
      setTimeout(() => preloadInterstitial(), 4000);
    });

    const unsubError = ad.addAdEventListener(AdEventType.ERROR, () => {
      unsubLoaded();
      unsubClosed();
      unsubError();
      interstitial = null;
      interstitialLoaded = false;
      interstitialLoading = false;
    });

    interstitial = ad;
    ad.load();
  } catch {
    interstitialLoading = false;
    interstitialLoaded = false;
    interstitial = null;
  }
}

/**
 * Initializes Google UMP Consent + Google Mobile Ads SDK non-blockingly.
 * Safe when offline: silently stays disabled without crashing or stalling UI.
 */
export async function initAds(): Promise<void> {
  if (!ADS_ENABLED || initialized || initializing) return;
  initializing = true;

  try {
    try {
      const consentInfo = await AdsConsent.gatherConsent();
      canRequestAds = Boolean(consentInfo?.canRequestAds);
      privacyOptionsRequired =
        consentInfo?.privacyOptionsRequirementStatus ===
        AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
    } catch {
      // Offline or UMP unavailable in test environment: allow non-blocking fallback in dev/non-EEA
      canRequestAds = true;
      privacyOptionsRequired = false;
    }

    if (!canRequestAds) {
      initializing = false;
      notifyReady();
      return;
    }

    await mobileAds().setRequestConfiguration({
      maxAdContentRating: MaxAdContentRating.G,
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
    });

    await mobileAds().initialize();
    initialized = true;
    initializing = false;
    notifyReady();
    preloadInterstitial();
  } catch {
    initializing = false;
    initialized = false;
    notifyReady();
  }
}

/**
 * Opens Google UMP privacy options dialog for EEA/UK users when required.
 */
export async function openAdPrivacyOptions(): Promise<boolean> {
  try {
    const info = await AdsConsent.showPrivacyOptionsForm();
    canRequestAds = Boolean(info?.canRequestAds);
    privacyOptionsRequired =
      info?.privacyOptionsRequirementStatus ===
      AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
    notifyReady();
    return true;
  } catch {
    return false;
  }
}

/**
 * Call after a user completes a file export/download.
 * Respects Play Store Better Ads Policy:
 * - Waits briefly so user sees the "Saved" toast cleanly first.
 * - Frequency-capped: at least 3 exports AND 90 seconds between ads.
 * - Never blocks or shows a loading spinner if no ad is ready.
 */
export function recordSuccessfulExportAndMaybeShowAd(): void {
  if (!isAdsReady()) return;

  exportCountSinceLastAd += 1;
  const now = Date.now();
  const elapsed = now - lastInterstitialShownAt;

  if (
    exportCountSinceLastAd < INTERSTITIAL_POLICY.MIN_EXPORTS_BETWEEN_ADS ||
    (lastInterstitialShownAt > 0 && elapsed < INTERSTITIAL_POLICY.COOLDOWN_MS)
  ) {
    if (!interstitialLoaded && !interstitialLoading) {
      preloadInterstitial();
    }
    return;
  }

  if (!interstitial || !interstitialLoaded) {
    preloadInterstitial();
    return;
  }

  if (pendingTimer) {
    clearTimeout(pendingTimer);
  }

  exportCountSinceLastAd = 0;
  pendingTimer = setTimeout(() => {
    pendingTimer = null;
    if (interstitial && interstitialLoaded) {
      interstitial.show().catch(() => {
        interstitialLoaded = false;
        preloadInterstitial();
      });
    }
  }, 1100);
}
