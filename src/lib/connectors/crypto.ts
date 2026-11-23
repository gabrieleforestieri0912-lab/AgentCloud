import crypto from "crypto";
import type { TokenEnvelope } from "./types";

const ALGO = "aes-256-gcm";

function keyFromEnv(): Buffer {
  const k =
    process.env.TOKEN_ENCRYPTION_KEY ||
    process.env.INTEGRATIONS_TOKEN_ENCRYPTION_KEY ||
    process.env.OAUTH_TOKEN_ENCRYPTION_KEY ||
    process.env.TENANT_STORE_KEY;
  if (!k) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("TOKEN_ENCRYPTION_KEY is not set");
    }
    return crypto.createHash("sha256").update("dev-connector-key").digest();
  }
  // Supporta chiave in base64 (32 byte) oppure stringa arbitraria (derivata).
  try {
    const buf = Buffer.from(k, "base64");
    if (buf.length === 32) return buf;
  } catch {
    // fallthrough
  }
  return crypto.createHash("sha256").update(k).digest();
}

export function encryptToken(plain: string): TokenEnvelope {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, keyFromEnv(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    data: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  };
}

export function decryptToken(envelope: TokenEnvelope | null | undefined): string | null {
  if (!envelope) return null;
  try {
    const decipher = crypto.createDecipheriv(
      ALGO,
      keyFromEnv(),
      Buffer.from(envelope.iv, "base64"),
    );
    decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(envelope.data, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export function currentKeyVersion(): number {
  return 1;
}
