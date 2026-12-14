import { createCipheriv, createDecipheriv, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * ORBIT Vault encryption: AES-256-GCM with a per-item scrypt-derived key.
 * The password is never stored or transmitted; only ciphertext + salt + iv are kept.
 */
const KEY_LEN = 32;
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export type SealedPayload = {
  ciphertext: string;
  iv: string;
  salt: string;
  sizeBytes: number;
};

export function sealVaultItem(plaintext: string, password: string): SealedPayload {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = scryptSync(password, salt, KEY_LEN, SCRYPT_OPTS);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    ciphertext: Buffer.concat([encrypted, tag]).toString("base64"),
    iv: iv.toString("base64"),
    salt: salt.toString("base64"),
    sizeBytes: Buffer.byteLength(plaintext, "utf8"),
  };
}

export function openVaultItem(
  sealed: { ciphertext: string; iv: string; salt: string },
  password: string,
): string | null {
  try {
    const raw = Buffer.from(sealed.ciphertext, "base64");
    const tag = raw.subarray(raw.length - 16);
    const body = raw.subarray(0, raw.length - 16);
    const key = scryptSync(password, Buffer.from(sealed.salt, "base64"), KEY_LEN, SCRYPT_OPTS);
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(sealed.iv, "base64"));
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(body), decipher.final()]);
    return plain.toString("utf8");
  } catch {
    return null;
  }
}

export function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(100, score * 20);
}

export function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}
