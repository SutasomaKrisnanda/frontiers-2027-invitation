/**
 * Registration CTA configuration — single source of truth for the
 * "Daftar Sekarang" bridge between Zona C (03c) and Zona D (03d).
 *
 * Deadline: 30 Desember 2026, 23.59.59.999 WITA (UTC+8).
 * The offset is baked into the ISO string so the cutoff is an absolute
 * instant regardless of the visitor's device timezone.
 */
export const REGISTRATION_URL = 'https://forms.gle/f3kVUjU5WvENgb1ZA';

export const REGISTRATION_DEADLINE_ISO = '2026-12-30T23:59:59.999+08:00';

export const REGISTRATION_DEADLINE_MS = Date.parse(
  REGISTRATION_DEADLINE_ISO
);

export const REGISTRATION_TIMEZONE_LABEL = 'WITA';

export const REGISTRATION_DEADLINE_DATE = '30 Desember 2026';

export const REGISTRATION_DEADLINE_TIME = '23.59 WITA';

export const REGISTRATION_DEADLINE_LABEL = `${REGISTRATION_DEADLINE_DATE} · ${REGISTRATION_DEADLINE_TIME}`;

export const REGISTRATION_STUB_DATE = '30 DES 2026';

/**
 * Registration is open through 23:59:59.999 WITA on 30 December 2026.
 * At 00.00.00 WITA on 31 December 2026 the status flips to closed.
 */
export function isRegistrationOpen(now = Date.now()) {
  return now <= REGISTRATION_DEADLINE_MS;
}
