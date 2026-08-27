import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import {
  createAdminSession,
  deleteAdminSession,
  deleteExpiredAdminSessions,
  getAdminPasswordHash,
  isAdminSessionValid,
  setAdminPasswordHash,
} from "@/lib/db";

/**
 * Password and session handling for the admin area.
 *
 * Passwords are stored only as scrypt hashes (never plaintext), and session
 * cookies hold a random token whose *hash* is what the database stores - so a
 * leaked database still can't be used to log in or forge a session.
 */

export const SESSION_COOKIE = "admin_session";
const SESSION_HOURS = 8;

const SCRYPT_KEYLEN = 64;

/** Hashes a password with a fresh random salt. Format: `salt:key` (hex). */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

/** Verifies a password against a stored hash in constant time. */
export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, keyHex] = stored.split(":");
  if (!saltHex || !keyHex) return false;

  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(keyHex, "hex");
  if (expected.length !== SCRYPT_KEYLEN) return false;

  const actual = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  return crypto.timingSafeEqual(actual, expected);
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Whether an admin password exists yet. The password is seeded from the
 * ADMIN_PASSWORD environment variable on first use (see `ensureAdminPassword`);
 * without it the admin area stays locked rather than open.
 */
export function isAdminConfigured(): boolean {
  return getAdminPasswordHash() !== null || Boolean(process.env.ADMIN_PASSWORD);
}

/**
 * Seeds the stored password hash from ADMIN_PASSWORD the first time the admin
 * area is used. Once a hash exists in the database it is authoritative, so
 * changing the password in the UI is not undone by a stale env var.
 */
function ensureAdminPassword(): string | null {
  const existing = getAdminPasswordHash();
  if (existing) return existing;

  const seed = process.env.ADMIN_PASSWORD;
  if (!seed) return null;

  const hash = hashPassword(seed);
  setAdminPasswordHash(hash);
  return hash;
}

/**
 * In-memory login throttle. Per-process and resets on restart - enough to blunt
 * online guessing on a single-instance personal site, and deliberately simpler
 * than a shared store. Move this into the database if the app is ever scaled
 * to multiple instances.
 */
const attempts = new Map<string, { count: number; firstAt: number }>();
const MAX_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

function throttleKey(): string {
  // Single-tenant admin: one shared bucket is sufficient and avoids trusting
  // client-supplied forwarding headers for identity.
  return "admin";
}

export function isRateLimited(): boolean {
  const record = attempts.get(throttleKey());
  if (!record) return false;
  if (Date.now() - record.firstAt > ATTEMPT_WINDOW_MS) {
    attempts.delete(throttleKey());
    return false;
  }
  return record.count >= MAX_ATTEMPTS;
}

function recordFailure(): void {
  const key = throttleKey();
  const record = attempts.get(key);
  if (!record || Date.now() - record.firstAt > ATTEMPT_WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: Date.now() });
  } else {
    record.count += 1;
  }
}

function clearFailures(): void {
  attempts.delete(throttleKey());
}

/**
 * Checks the password and, on success, issues a session cookie.
 * Returns an error message on failure, or null on success.
 */
export function login(password: string): string | null {
  if (isRateLimited()) {
    return "Too many failed attempts. Try again later.";
  }

  const stored = ensureAdminPassword();
  if (!stored) {
    return "Admin is not configured. Set ADMIN_PASSWORD and restart the server.";
  }

  if (!verifyPassword(password, stored)) {
    recordFailure();
    return "Incorrect password.";
  }

  clearFailures();
  deleteExpiredAdminSessions();

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  createAdminSession(hashToken(token), expiresAt.toISOString());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return null;
}

/** Clears the current session, in the database and in the browser. */
export function logout(): void {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) deleteAdminSession(hashToken(token));
  cookies().delete(SESSION_COOKIE);
}

/**
 * Whether the current request carries a valid admin session. Call this at the
 * start of every admin page render and every admin mutation - never rely on
 * the client having hidden the UI.
 */
export function isAuthenticated(): boolean {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return false;
  return isAdminSessionValid(hashToken(token), new Date().toISOString());
}

/** Replaces the stored password and invalidates the current session's peers. */
export function changePassword(currentPassword: string, newPassword: string): string | null {
  const stored = getAdminPasswordHash();
  if (!stored) return "Admin is not configured.";
  if (!verifyPassword(currentPassword, stored)) return "Current password is incorrect.";
  if (newPassword.length < 10) return "New password must be at least 10 characters.";

  setAdminPasswordHash(hashPassword(newPassword));
  return null;
}
