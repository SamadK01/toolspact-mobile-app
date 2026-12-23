/* global jest */

jest.mock(
  '@react-native-async-storage/async-storage',
  () => ({
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve()),
    removeItem: jest.fn(() => Promise.resolve()),
    clear: jest.fn(() => Promise.resolve()),
  }),
);

jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
  getString: jest.fn(() => Promise.resolve('')),
}));

jest.mock('react-native-share', () => ({
  open: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-fs', () => ({
  CachesDirectoryPath: '/tmp',
  DocumentDirectoryPath: '/tmp',
  readFile: jest.fn(() => Promise.resolve('')),
  writeFile: jest.fn(() => Promise.resolve()),
  stat: jest.fn(() => Promise.resolve({ size: 0 })),
}));

jest.mock('@react-native-camera-roll/camera-roll', () => ({
  CameraRoll: { save: jest.fn(() => Promise.resolve()), saveAsset: jest.fn(() => Promise.resolve()) },
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(() => Promise.resolve({ assets: [] })),
  launchCamera: jest.fn(() => Promise.resolve({ assets: [] })),
}));

jest.mock('@react-native-documents/picker', () => ({
  pick: jest.fn(() => Promise.resolve([])),
  keepLocalCopy: jest.fn(() => Promise.resolve([])),
  types: { images: 'images', video: 'video', pdf: 'pdf', xls: 'xls', xlsx: 'xlsx', csv: 'csv', plainText: 'text/plain', docx: 'docx', doc: 'doc', allFiles: '*/*' },
  isErrorWithCode: jest.fn(() => false),
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
}));

jest.mock('react-native-webview', () => ({
  WebView: require('react').forwardRef((props, ref) => require('react').createElement('WebView', { ...props, ref })),
}));

jest.mock('react-native-google-mobile-ads', () => {
  const React = require('react');
  const mockAd = {
    addAdEventListener: jest.fn(() => jest.fn()),
    load: jest.fn(),
    show: jest.fn(() => Promise.resolve()),
  };
  const mobileAds = jest.fn(() => ({
    initialize: jest.fn(() => Promise.resolve([])),
    setRequestConfiguration: jest.fn(() => Promise.resolve()),
  }));
  return {
    __esModule: true,
    default: mobileAds,
    MobileAds: mobileAds,
    BannerAd: (props) => React.createElement('BannerAd', props),
    BannerAdSize: {
      ANCHORED_ADAPTIVE_BANNER: 'ANCHORED_ADAPTIVE_BANNER',
      BANNER: 'BANNER',
    },
    AdEventType: {
      LOADED: 'loaded',
      CLOSED: 'closed',
      ERROR: 'error',
    },
    MaxAdContentRating: { G: 'G', PG: 'PG', T: 'T', MA: 'MA' },
    AdsConsentPrivacyOptionsRequirementStatus: {
      REQUIRED: 'REQUIRED',
      NOT_REQUIRED: 'NOT_REQUIRED',
      UNKNOWN: 'UNKNOWN',
    },
    AdsConsent: {
      gatherConsent: jest.fn(() =>
        Promise.resolve({ canRequestAds: false, privacyOptionsRequirementStatus: 'NOT_REQUIRED' })
      ),
      showPrivacyOptionsForm: jest.fn(() =>
        Promise.resolve({ canRequestAds: false, privacyOptionsRequirementStatus: 'NOT_REQUIRED' })
      ),
    },
    InterstitialAd: {
      createForAdRequest: jest.fn(() => mockAd),
    },
  };
});
