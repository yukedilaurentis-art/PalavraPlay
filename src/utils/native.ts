import { Capacitor } from '@capacitor/core';

export function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.location.protocol === 'capacitor:') return true;
    if (Capacitor?.isNativePlatform?.()) return true;
  } catch {
    // ignore
  }
  const win = window as typeof window & {
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  return Boolean(win.Capacitor?.isNativePlatform?.());
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)
  );
}

export interface IosNativePlayerHandler {
  postMessage: (msg: Record<string, unknown>) => void;
}

export function getIosNativePlayerHandler(): IosNativePlayerHandler | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    webkit?: { messageHandlers?: { oblivionPlayer?: IosNativePlayerHandler } };
  };
  return win?.webkit?.messageHandlers?.oblivionPlayer || null;
}

export function sendIosNativePlayerCommand(msg: Record<string, unknown>): boolean {
  const handler = getIosNativePlayerHandler();
  if (!handler) return false;
  try {
    handler.postMessage(msg);
    return true;
  } catch {
    return false;
  }
}

export function triggerHaptic(enabled = true): void {
  if (!enabled || typeof navigator === 'undefined') return;
  try {
    navigator.vibrate?.(10);
  } catch {
    // ignore
  }
}
