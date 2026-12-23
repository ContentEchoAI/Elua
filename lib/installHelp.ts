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

export const INSTALL_DISMISS_KEY = 'elua-install-dismissed';
export const INSTALL_POST_FINISHED_KEY = 'elua-finished-post';
export const INSTALL_POST_FINISHED_EVENT = 'elua-post-finished';
export const INSTALL_GUEST_USED_KEY = 'eluaGuestUsed';
export const INSTALL_GENERATIONS_USED_KEY = 'generationsUsed';

type ReadableStorage = {
  getItem(key: string): string | null;
};

/** First-time visitors have not finished a post, so skip the install card. */
export function hasFinishedInstallPost(storage: ReadableStorage): boolean {
  try {
    if (storage.getItem(INSTALL_POST_FINISHED_KEY) === '1') return true;
    if (storage.getItem(INSTALL_GUEST_USED_KEY) === '1') return true;
    const used = Number(storage.getItem(INSTALL_GENERATIONS_USED_KEY) || '0');
    return Number.isFinite(used) && used > 0;
  } catch {
    return false;
  }
}

export function shouldShowInstallCard(input: {
  dismissed: boolean;
  standalone: boolean;
  finishedPost: boolean;
  appleMobile: boolean;
  android: boolean;
  compactViewport: boolean;
}): boolean {
  if (input.dismissed || input.standalone || !input.finishedPost) return false;
  return input.appleMobile || input.android || input.compactViewport;
}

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
