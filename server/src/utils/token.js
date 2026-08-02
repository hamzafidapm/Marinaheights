const jwt = require('jsonwebtoken');

const TOKEN_TTL = '7d';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const COOKIE_NAME = 'token';

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_TTL,
  });
}

function cookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    // Frontend and backend are on different domains in production (e.g. a
    // Vercel/Netlify frontend + Railway backend), which makes every API call
    // a cross-site request. SameSite=Lax cookies are not sent on cross-site
    // fetch/XHR (only on top-level navigations), so the cookie would silently
    // stop reaching the server after login. SameSite=None (requires Secure)
    // is needed cross-site; Lax is kept for local dev where both run on localhost.
    sameSite: isProd ? 'none' : 'lax',
  };
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: COOKIE_MAX_AGE_MS });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

module.exports = { COOKIE_NAME, signToken, setAuthCookie, clearAuthCookie };
