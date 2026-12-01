import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");
let warnedFallback = false;

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  if (!warnedFallback) {
    warnedFallback = true;
    console.warn("[auth] JWT_SECRET missing or short in .env; using ephemeral secret for this process.");
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export const AUTH_COOKIE_NAME = "mentor_token";

export function signAuthToken(user, rememberMe = false) {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role
    },
    getJwtSecret(),
    { expiresIn: rememberMe ? "30d" : "7d" }
  );
}

export function setAuthCookie(res, token, rememberMe = false) {
  const maxAge = (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000;
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge,
    path: "/"
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
}

function extractToken(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Authentication required." });
    }

    let payload;
    try {
      payload = jwt.verify(token, getJwtSecret());
    } catch {
      clearAuthCookie(res);
      return res.status(401).json({ error: "Session expired or invalid. Please sign in again." });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({ error: "Account no longer exists." });
    }

    req.user = user.toSafeJSON();
    next();
  } catch (err) {
    console.error("[auth] requireAuth error:", err);
    res.status(500).json({ error: "Authentication check failed." });
  }
}

/**
 * Simple sliding-window rate limiter for auth endpoints to mitigate brute force.
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 25 } = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const key = req.ip || req.headers["x-forwarded-for"] || "local";
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      const retryAfter = Math.ceil((record.resetAt - now) / 1000);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: `Too many authentication attempts. Try again in ${retryAfter}s.`
      });
    }

    next();
  };
}
