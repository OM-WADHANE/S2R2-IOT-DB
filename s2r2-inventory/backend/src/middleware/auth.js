// src/middleware/auth.js
"use strict";

const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "s2r2-change-me-in-production";

/**
 * Middleware: verifies Bearer JWT token.
 * Attaches decoded payload to req.user.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token  = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required" });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = { requireAuth };
