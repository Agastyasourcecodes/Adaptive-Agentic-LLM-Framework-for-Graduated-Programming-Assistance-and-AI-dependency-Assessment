import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signAuthToken, setAuthCookie, clearAuthCookie } from "../middleware/auth.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BCRYPT_ROUNDS = 12;

function validateRegistration({ name, email, password, confirmPassword, role }) {
  const fields = {};

  const trimmedName = typeof name === "string" ? name.trim() : "";
  if (!trimmedName) {
    fields.name = "Full name is required.";
  } else if (trimmedName.length < 2 || trimmedName.length > 60) {
    fields.name = "Name must be between 2 and 60 characters.";
  }

  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!normalizedEmail) {
    fields.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    fields.email = "Enter a valid email address.";
  }

  const pwd = typeof password === "string" ? password : "";
  if (!pwd) {
    fields.password = "Password is required.";
  } else {
    const issues = [];
    if (pwd.length < 8) issues.push("at least 8 characters");
    if (!/[A-Z]/.test(pwd)) issues.push("an uppercase letter");
    if (!/[a-z]/.test(pwd)) issues.push("a lowercase letter");
    if (!/[0-9]/.test(pwd)) issues.push("a number");
    if (!/[^A-Za-z0-9]/.test(pwd)) issues.push("a special character");
    if (issues.length > 0) {
      fields.password = `Password must include ${issues.join(", ")}.`;
    }
  }

  if (confirmPassword !== undefined && confirmPassword !== pwd) {
    fields.confirmPassword = "Passwords do not match.";
  }

  const normalizedRole = role === "researcher" ? "researcher" : "student";

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    cleaned: {
      name: trimmedName,
      email: normalizedEmail,
      password: pwd,
      role: normalizedRole
    }
  };
}

function validateLogin({ email, password }) {
  const fields = {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const pwd = typeof password === "string" ? password : "";

  if (!normalizedEmail) {
    fields.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    fields.email = "Enter a valid email address.";
  }

  if (!pwd) {
    fields.password = "Password is required.";
  }

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    cleaned: { email: normalizedEmail, password: pwd }
  };
}

export async function register(req, res) {
  try {
    const { valid, fields, cleaned } = validateRegistration(req.body || {});
    if (!valid) {
      const firstError = Object.values(fields)[0] || "Invalid registration details.";
      return res.status(400).json({ error: firstError, fields });
    }

    const existing = await User.findOne({ email: cleaned.email }).lean();
    if (existing) {
      return res.status(409).json({
        error: "An account with this email already exists.",
        fields: { email: "An account with this email already exists." }
      });
    }

    const passwordHash = await bcrypt.hash(cleaned.password, BCRYPT_ROUNDS);
    const user = await User.create({
      name: cleaned.name,
      email: cleaned.email,
      passwordHash,
      role: cleaned.role,
      lastLoginAt: new Date()
    });

    const token = signAuthToken(user, false);
    setAuthCookie(res, token, false);

    return res.status(201).json({
      user: user.toSafeJSON(),
      token
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error: "An account with this email already exists.",
        fields: { email: "An account with this email already exists." }
      });
    }
    console.error("[auth/register] error:", err);
    return res.status(500).json({ error: "Registration failed. Please try again." });
  }
}

export async function login(req, res) {
  try {
    const { valid, fields, cleaned } = validateLogin(req.body || {});
    if (!valid) {
      const firstError = Object.values(fields)[0] || "Invalid login credentials.";
      return res.status(400).json({ error: firstError, fields });
    }

    const user = await User.findOne({ email: cleaned.email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const match = await bcrypt.compare(cleaned.password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const rememberMe = Boolean(req.body?.rememberMe);
    const token = signAuthToken(user, rememberMe);
    setAuthCookie(res, token, rememberMe);

    return res.json({
      user: user.toSafeJSON(),
      token
    });
  } catch (err) {
    console.error("[auth/login] error:", err);
    return res.status(500).json({ error: "Sign in failed. Please try again." });
  }
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}

export function me(req, res) {
  res.json({ user: req.user });
}
