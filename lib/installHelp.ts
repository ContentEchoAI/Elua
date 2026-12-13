export type InstallGuideId =
  | 'ios-safari'
  | 'ios-other'
  | 'android'
  | 'samsung'
  | 'firefox'
  | 'desktop';

export type InstallGuide = {
  id: InstallGuideId;
  steps: string[];
};

const IOS_NON_SAFARI =
  /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|Instagram|FBAN|FBAV|FB_IAB|FBIOS|BytedanceWebview|TikTok|Musical_ly|Snapchat|Twitter|LinkedIn|Line\/|GSA\/|MicroMessenger|Pinterest/i;

/**
 * Safari on iPhone and iPad includes Version/ and Safari, and not a
 * branded in-app or alternate-browser token. Chrome on iOS is CriOS.
 */
export function isIosSafariUserAgent(userAgent: string): boolean {
  if (IOS_NON_SAFARI.test(userAgent)) return false;
  return /Version\/[\d.]+/i.test(userAgent) && /Safari/i.test(userAgent);
}

export function installGuide(input: {
  userAgent: string;
  ios: boolean;
}): InstallGuide {
  const { userAgent, ios } = input;

  if (ios) {
    if (!isIosSafariUserAgent(userAgent)) {
      return {
        id: 'ios-other',
        steps: [
          'Open www.eluaapp.com in Safari.',
          'Tap the Share button, then Add to Home Screen.',
          'Or use this browser\'s share menu if it includes Add to Home Screen.',
        ],
      };
    }
    return {
      id: 'ios-safari',
      steps: ['Tap the Share button.', 'Tap Add to Home Screen.'],
    };
  }

  if (/SamsungBrowser/i.test(userAgent)) {
    return {
      id: 'samsung',
      steps: ['Open the browser menu.', 'Tap Add page to, then Home screen.'],
    };
  }

  if (/Firefox/i.test(userAgent)) {
    return {
      id: 'firefox',
      steps: ['Open the browser menu.', 'Tap Install or Add to Home screen.'],
    };
  }

  if (/Android/i.test(userAgent)) {
    return {
      id: 'android',
      steps: [
        'Open the browser menu.',
        'Tap Install app or Add to Home screen.',
      ],
    };
  }

  return {
    id: 'desktop',
    steps: [
      'Open the Chrome or Edge menu.',
      'Choose Install Elua, or use the install icon in the address bar.',
    ],
  };
}
