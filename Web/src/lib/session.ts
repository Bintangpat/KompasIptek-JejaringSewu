import { UserRole } from "@/types";

export interface SessionPayload {
  token: string;
  role: UserRole;
  userId: string;
  fullName: string;
  pekonId?: string;
  phoneNumber?: string;
}

const SESSION_COOKIE_NAME = "jejaring_session";
const ROLE_COOKIE_NAME = "jejaring_role";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari dalam detik

/**
 * Menyimpan data sesi ke dalam document.cookie (Client-Side).
 */
export function setSessionCookie(session: SessionPayload): void {
  if (typeof document === "undefined") return;

  try {
    const serialized = encodeURIComponent(JSON.stringify(session));
    document.cookie = `${SESSION_COOKIE_NAME}=${serialized}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
    document.cookie = `${ROLE_COOKIE_NAME}=${session.role}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch (err) {
    console.error("Gagal menyimpan session cookie:", err);
  }
}

/**
 * Membaca dan mem-parsing data sesi dari document.cookie (Client-Side).
 */
export function getSessionCookie(): SessionPayload | null {
  if (typeof document === "undefined") return null;

  try {
    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const [rawKey, ...rest] = cookie.trim().split("=");
      if (rawKey === SESSION_COOKIE_NAME) {
        const rawValue = rest.join("=");
        if (!rawValue) return null;
        const decoded = decodeURIComponent(rawValue);
        return JSON.parse(decoded) as SessionPayload;
      }
    }
    return null;
  } catch (err) {
    console.error("Gagal membaca session cookie:", err);
    return null;
  }
}

/**
 * Menghapus seluruh cookie sesi saat pengguna melakukan logout.
 */
export function clearSessionCookie(): void {
  if (typeof document === "undefined") return;

  document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  document.cookie = `${ROLE_COOKIE_NAME}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}
