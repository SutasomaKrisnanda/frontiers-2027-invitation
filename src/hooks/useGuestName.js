import { useMemo } from 'react';

const DEFAULT_GUEST_FALLBACK = 'Fungsionaris Hermestha';

/**
 * Sanitizes raw `?to=` query parameter value.
 */
function sanitizeGuestParam(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') return '';

  let decoded = rawValue;
  try {
    decoded = decodeURIComponent(rawValue);
  } catch {
    decoded = rawValue;
  }

  return decoded
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

/**
 * Parses `?to=` from window.location.search without mutating the URL.
 * Fallback: "Fungsionaris Hermestha".
 */
export function useGuestName(fallback = DEFAULT_GUEST_FALLBACK) {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        guestName: fallback,
        hasCustomGuest: false,
        roleLabel: DEFAULT_GUEST_FALLBACK,
      };
    }

    const params = new URLSearchParams(window.location.search);
    const rawTo = params.get('to');
    const cleaned = sanitizeGuestParam(rawTo);

    if (cleaned.length > 0) {
      return {
        guestName: cleaned,
        hasCustomGuest: true,
        roleLabel: DEFAULT_GUEST_FALLBACK,
      };
    }

    return {
      guestName: fallback,
      hasCustomGuest: false,
      roleLabel: DEFAULT_GUEST_FALLBACK,
    };
  }, [fallback]);
}
