const TOKEN_KEY = "token";
const LEGACY_BOOKING_IDS_KEY = "flyAwayBookingIds";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

function bookingIdsKey(userId?: number): string {
  return userId ? `flyAwayBookingIds:${userId}` : LEGACY_BOOKING_IDS_KEY;
}

function parseBookingIds(value: string | null): number[] {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((item) => Number(item))
      .filter((item) => Number.isInteger(item) && item > 0);
  } catch {
    return [];
  }
}

function writeBookingIds(key: string, ids: number[]): void {
  localStorage.setItem(key, JSON.stringify(Array.from(new Set(ids))));
}

export function getBookingIds(userId?: number): number[] {
  const scopedIds = parseBookingIds(localStorage.getItem(bookingIdsKey(userId)));
  const legacyIds = parseBookingIds(localStorage.getItem(LEGACY_BOOKING_IDS_KEY));
  return Array.from(new Set([...scopedIds, ...legacyIds]));
}

export function addBookingId(id: number, userId?: number): void {
  const scopedKey = bookingIdsKey(userId);
  writeBookingIds(scopedKey, [...getBookingIds(userId), id]);

  if (userId) {
    writeBookingIds(LEGACY_BOOKING_IDS_KEY, [...getBookingIds(), id]);
  }
}
