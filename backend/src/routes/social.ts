import { Router } from 'express';
import { setSocialProfile, socialProfile } from '../store';
import { generateRecommendation } from '../claude';

const router = Router();

const META_APP_ID = process.env.META_APP_ID || '';
const META_APP_SECRET = process.env.META_APP_SECRET || '';
const META_REDIRECT_URI = process.env.META_REDIRECT_URI || 'http://localhost:4000/api/social/callback';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const GRAPH_API_VERSION = 'v21.0';

/**
 * TODO (highest-risk item — verify early with your Meta developer app):
 * This currently requests `public_profile,email` only, which works immediately for
 * Testers with zero App Review. Pulling actual posts/media for richer personalization
 * needs additional permissions (e.g. `user_posts`) which may or may not self-grant for
 * Testers depending on the current Graph API version/policy — confirm this directly in
 * the Meta App Dashboard once the app is registered, and fall back to profile-name-based
 * personalization if deeper permissions aren't available in time.
 */

// Step 1: send the user to Facebook's OAuth dialog
router.get('/connect', (_req, res) => {
  const scope = ['public_profile', 'email'].join(',');
  const authUrl =
    `https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth` +
    `?client_id=${encodeURIComponent(META_APP_ID)}` +
    `&redirect_uri=${encodeURIComponent(META_REDIRECT_URI)}` +
    `&scope=${encodeURIComponent(scope)}`;
  res.redirect(authUrl);
});

// Step 2: Facebook redirects back here with a `code`
router.get('/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code || typeof code !== 'string') {
      res.redirect(`${FRONTEND_URL}?connected=false`);
      return;
    }

    const tokenUrl =
      `https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token` +
      `?client_id=${encodeURIComponent(META_APP_ID)}` +
      `&redirect_uri=${encodeURIComponent(META_REDIRECT_URI)}` +
      `&client_secret=${encodeURIComponent(META_APP_SECRET)}` +
      `&code=${encodeURIComponent(code)}`;

    const tokenRes = await fetch(tokenUrl);
    const tokenData = (await tokenRes.json()) as { access_token?: string; error?: unknown };

    if (!tokenData.access_token) {
      console.error('Meta token exchange failed', tokenData);
      res.redirect(`${FRONTEND_URL}?connected=false`);
      return;
    }

    const profileRes = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(tokenData.access_token)}`
    );
    const profile = (await profileRes.json()) as { id: string; name?: string; email?: string };

    setSocialProfile({
      name: profile.name,
      email: profile.email,
      mediaSummary: `Connected Facebook account for ${profile.name ?? 'the traveller'}.`,
      connectedAt: new Date().toISOString(),
    });

    res.redirect(`${FRONTEND_URL}?connected=true`);
  } catch (err) {
    console.error('social callback error', err);
    res.redirect(`${FRONTEND_URL}?connected=false`);
  }
});

router.get('/profile', (_req, res) => {
  res.json({ profile: socialProfile });
});

router.get('/recommendation', async (_req, res) => {
  try {
    const summary =
      socialProfile?.mediaSummary ??
      'No social account connected — give a generic but warm first recommendation for a solo traveller.';
    const recommendation = await generateRecommendation(summary);
    res.json({ recommendation, personalized: Boolean(socialProfile) });
  } catch (err) {
    console.error('recommendation error', err);
    res.status(500).json({ error: 'Could not generate a recommendation right now.' });
  }
});

export default router;
