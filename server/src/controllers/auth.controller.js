const crypto = require('crypto');
const { getGoogleAuthUrl, verifyGoogleCode } = require('../integrations/googleAuth.integration');
const { signToken, getSafeUser, findOrCreateGoogleUser } = require('../services/auth.service');
const { AUTH_COOKIE_NAME } = require('../middleware/auth.middleware');

const OAUTH_STATE_COOKIE = 'imgpxlai_oauth_state';

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
}

function googleLogin(req, res, next) {
  try {
    const state = crypto.randomBytes(24).toString('hex');
    res.cookie(OAUTH_STATE_COOKIE, state, {
      ...getCookieOptions(),
      maxAge: 10 * 60 * 1000,
    });
    const url = getGoogleAuthUrl(state);
    return res.redirect(url);
  } catch (err) {
    return next(err);
  }
}

async function googleCallback(req, res) {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const { code, state, error } = req.query;
  const savedState = req.cookies?.[OAUTH_STATE_COOKIE];

  res.clearCookie(OAUTH_STATE_COOKIE, getCookieOptions());

  if (error) {
    return res.redirect(`${frontendUrl}/login?error=oauth_cancelled`);
  }
  if (!state || !savedState || state !== savedState) {
    return res.redirect(`${frontendUrl}/login?error=invalid_state`);
  }
  if (!code) {
    return res.redirect(`${frontendUrl}/login?error=missing_code`);
  }

  try {
    const profile = await verifyGoogleCode(code);
    const user = await findOrCreateGoogleUser(profile);
    const token = signToken(user._id);

    res.cookie(AUTH_COOKIE_NAME, token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(`${frontendUrl}/dashboard`);
  } catch (err) {
    return res.redirect(`${frontendUrl}/login?error=auth_failed`);
  }
}

function getMe(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: { user: getSafeUser(req.user) },
  });
}

function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
}

module.exports = { googleLogin, googleCallback, getMe, logout };
