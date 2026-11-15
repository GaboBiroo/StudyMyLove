export type DeviceModePreference = 'auto' | 'ipad' | 'pc';

export interface DetectedDeviceProfile {
  preference: DeviceModePreference;
  effectiveMode: 'ipad' | 'pc';
  isNativeIPadOS: boolean;
  applePencilDetected: boolean;
  lastPointerType: 'pen' | 'touch' | 'mouse';
}

const DEVICE_PREF_STORAGE_KEY = 'studymylove_device_mode_pref_v1';
const APPLE_PENCIL_SEEN_KEY = 'studymylove_apple_pencil_seen_v1';

export function detectNativeIPadOS(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouch = navigator.maxTouchPoints || 0;

  // Classic iPad UA or iPadOS 13+ desktop-class Safari (reports Macintosh + multi-touch)
  const isIPadUA = /iPad/i.test(ua);
  const isIPadOS13Plus =
    (/Macintosh|MacIntel/i.test(ua) || /MacIntel/i.test(platform)) &&
    maxTouch > 1;
  const isCoarseTabletViewport =
    maxTouch > 1 &&
    window.innerWidth >= 700 &&
    window.innerWidth <= 1400 &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  return isIPadUA || isIPadOS13Plus || isCoarseTabletViewport;
}

export function loadDevicePreference(): DeviceModePreference {
  try {
    const raw = localStorage.getItem(DEVICE_PREF_STORAGE_KEY);
    if (raw === 'ipad' || raw === 'pc' || raw === 'auto') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'auto';
}

export function saveDevicePreference(pref: DeviceModePreference): void {
  try {
    localStorage.setItem(DEVICE_PREF_STORAGE_KEY, pref);
  } catch {
    // ignore
  }
}

export function loadApplePencilSeen(): boolean {
  try {
    return localStorage.getItem(APPLE_PENCIL_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markApplePencilSeen(): void {
  try {
    localStorage.setItem(APPLE_PENCIL_SEEN_KEY, 'true');
  } catch {
    // ignore
  }
}
