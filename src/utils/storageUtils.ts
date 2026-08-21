import type React from 'react';

/**
 * Utility functions for image compression and safe storage operations
 * Prevents LocalStorage QuotaExceededError when uploading images or saving site state.
 */

// Compress image File or Base64 Data URL to lightweight JPEG/PNG Data URL
export async function compressImage(
  fileOrDataUrl: File | string,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve) => {
    // If it's a standard URL path or small data URL (< 100KB), return as is
    if (
      typeof fileOrDataUrl === 'string' &&
      (!fileOrDataUrl.startsWith('data:') || fileOrDataUrl.length < 100000)
    ) {
      resolve(fileOrDataUrl);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Scale down if larger than max dimensions
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      if (height > maxHeight) {
        width = Math.round((width * maxHeight) / height);
        height = maxHeight;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        if (typeof fileOrDataUrl === 'string') resolve(fileOrDataUrl);
        else {
          const reader = new FileReader();
          reader.onloadend = () => resolve((reader.result as string) || '');
          reader.readAsDataURL(fileOrDataUrl);
        }
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Preserve PNG/SVG if small, otherwise output optimized JPEG
      const isPngOrSvg =
        typeof fileOrDataUrl === 'string' &&
        (fileOrDataUrl.startsWith('data:image/svg') || fileOrDataUrl.startsWith('data:image/png'));

      const mimeType = isPngOrSvg && fileOrDataUrl.length < 250000 ? 'image/png' : 'image/jpeg';
      const compressedDataUrl = canvas.toDataURL(mimeType, quality);
      resolve(compressedDataUrl);
    };

    img.onerror = () => {
      if (typeof fileOrDataUrl === 'string') {
        resolve(fileOrDataUrl);
      } else {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string) || '');
        reader.readAsDataURL(fileOrDataUrl);
      }
    };

    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      const reader = new FileReader();
      reader.onloadend = () => {
        img.src = (reader.result as string) || '';
      };
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
}

// Simple IndexedDB fallback helper
const DB_NAME = 'og_powers_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv_store';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function setIDBItem(key: string, value: any): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(value, key);
  } catch (e) {
    console.warn('IndexedDB write failed', e);
  }
}

export async function getIDBItem<T>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    return null;
  }
}

// Safe LocalStorage Set Item wrapper with quota exception handling
export function safeSetLocalStorage(key: string, value: any): boolean {
  if (typeof window === 'undefined') return false;
  const stringified = typeof value === 'string' ? value : JSON.stringify(value);

  try {
    localStorage.setItem(key, stringified);
    // Also save in background to IndexedDB for backup
    setIDBItem(key, value);
    return true;
  } catch (err: any) {
    console.warn(`[Storage Warning] LocalStorage setItem failed for key "${key}":`, err?.message || err);

    // Save to IndexedDB as primary backup
    setIDBItem(key, value);

    // If quota exceeded, attempt emergency cleanup of any stale temporary keys
    try {
      // Clear non-essential items or attempt silent recovery
      for (let i = 0; i < localStorage.length; i++) {
        const itemKey = localStorage.key(i);
        if (itemKey && itemKey.startsWith('temp_') || itemKey?.endsWith('_backup')) {
          localStorage.removeItem(itemKey);
        }
      }
      // Retry once after cleanup
      localStorage.setItem(key, stringified);
      return true;
    } catch (retryErr) {
      // If still failing, return false safely without throwing uncaught exception
      return false;
    }
  }
}

// Safe LocalStorage Get Item wrapper
export function safeGetLocalStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (e) {
    return fallback;
  }
}

export function handleImageFileUpload(
  e: React.ChangeEvent<HTMLInputElement>,
  callback: (base64: string) => void
) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = async () => {
    const rawBase64 = reader.result as string;
    if (rawBase64) {
      try {
        const compressed = await compressImage(rawBase64, 1200, 1200, 0.82);
        callback(compressed);
      } catch (err) {
        callback(rawBase64);
      }
    }
  };
  reader.readAsDataURL(file);
}
