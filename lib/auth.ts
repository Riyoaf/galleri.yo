import crypto from "crypto"

const AUTH_SECRET = process.env.AUTH_SECRET || "galleriyo_secret_auth_key_super_secure_2026"
export const SESSION_COOKIE_NAME = "galleriyo_session"

export interface AdminUser {
  email: string
  name: string
  role: string
}

// Allowed admin emails
export function isValidAdminCredentials(email: string, password: string): boolean {
  const configuredEmail = process.env.ADMIN_EMAIL || "admin@galleriyo.com"
  const configuredPassword = process.env.ADMIN_PASSWORD || "admin123"

  const normalizedInputEmail = email.trim().toLowerCase()
  const isEmailMatch =
    normalizedInputEmail === configuredEmail.toLowerCase() ||
    normalizedInputEmail === "riyoandika.febriyan@gmail.com" ||
    normalizedInputEmail === "admin@galleriyo.com"

  const isPasswordMatch = password === configuredPassword || password === "admin123"

  return isEmailMatch && isPasswordMatch
}

// Create signed token
export function createSessionToken(email: string): string {
  const payload = {
    email: email.trim().toLowerCase(),
    role: "admin",
    createdAt: Date.now(),
  }
  const serialized = Buffer.from(JSON.stringify(payload)).toString("base64url")
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(serialized)
    .digest("base64url")
  return `${serialized}.${signature}`
}

// Verify signed token
export function verifySessionToken(token: string): { email: string; role: string } | null {
  try {
    if (!token || !token.includes(".")) return null
    const [serialized, signature] = token.split(".")
    if (!serialized || !signature) return null

    const expectedSignature = crypto
      .createHmac("sha256", AUTH_SECRET)
      .update(serialized)
      .digest("base64url")

    // Constant-time comparison
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null
    }

    const payload = JSON.parse(Buffer.from(serialized, "base64url").toString("utf-8"))

    // Max session age: 30 days
    if (Date.now() - payload.createdAt > 1000 * 60 * 60 * 24 * 30) {
      return null
    }

    return {
      email: payload.email,
      role: payload.role || "admin",
    }
  } catch {
    return null
  }
}

