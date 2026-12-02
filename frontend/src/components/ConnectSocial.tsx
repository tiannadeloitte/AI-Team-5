'use client';

import { useEffect, useState } from 'react';
import { connectSocialUrl, getRecommendation, getSocialProfile, type SocialProfile } from '@/lib/api';

export default function ConnectSocial() {
  const [profile, setProfile] = useState<SocialProfile | null>(null);
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [personalized, setPersonalized] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    getSocialProfile().then(setProfile);
    if (params.get('connected') === 'true') {
      // Clean the URL and immediately fetch a fresh, tailored recommendation
      window.history.replaceState({}, '', window.location.pathname);
      loadRecommendation();
    }
  }, []);

  async function loadRecommendation() {
    setLoading(true);
    try {
      const result = await getRecommendation();
      setRecommendation(result.recommendation);
      setPersonalized(result.personalized);
      const updatedProfile = await getSocialProfile();
      setProfile(updatedProfile);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="border rounded-lg p-4 bg-white">
        {profile ? (
          <p className="text-sm text-zinc-700">
            ✅ Connected as <strong>{profile.name}</strong>
          </p>
        ) : (
          <>
            <p className="text-sm text-zinc-600 mb-3">
              Connect your Facebook/Instagram account so Compass can tailor recommendations to you.
            </p>
            <a
              href={connectSocialUrl()}
              className="inline-block rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-medium"
            >
              Connect Instagram / Facebook
            </a>
          </>
        )}
      </div>

      <div className="border rounded-lg p-4 bg-white">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-zinc-800">Your recommendation</h3>
          <button onClick={loadRecommendation} className="text-xs text-blue-600 font-medium">
            {loading ? 'Loading…' : 'Refresh'}
          </button>
        </div>
        {recommendation ? (
          <>
            <p className="text-sm text-zinc-700">{recommendation}</p>
            <p className="text-xs text-zinc-400 mt-2">
              {personalized ? '✨ Tailored to your connected account' : 'Generic — connect your account for a tailored pick'}
            </p>
          </>
        ) : (
          <p className="text-sm text-zinc-400">Click refresh to get a recommendation.</p>
        )}
      </div>
    </div>
  );
}
