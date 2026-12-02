// Simple in-memory data store for the hackathon demo.
// Intentionally not a database — single-process, single-demo-user scope is fine for today.
// Swap for a real datastore only if time allows; not required by the PRD.

export interface FeedPost {
  id: string;
  text: string;
  category: 'safety' | 'event' | 'gathering';
  location: string;
  createdAt: string;
}

export interface Challenge {
  id: string;
  text: string;
  status: 'pending' | 'complete';
}

export interface SocialProfile {
  name?: string;
  email?: string;
  mediaSummary?: string;
  connectedAt?: string;
}

const now = Date.now();

export const feedPosts: FeedPost[] = [
  {
    id: '1',
    text: '⚠️ Pickpocketing reported near the main train station after dark — stay alert and keep bags zipped.',
    category: 'safety',
    location: 'City Centre',
    createdAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: '2',
    text: '🎶 Free live jazz at Riverside Square tonight from 7pm — great spot to meet other travellers.',
    category: 'event',
    location: 'Riverside',
    createdAt: new Date(now - 1000 * 60 * 60).toISOString(),
  },
  {
    id: '3',
    text: '👋 Solo traveller coffee meetup tomorrow 10am at Café Lumière — all welcome, especially first-timers!',
    category: 'gathering',
    location: 'Old Town',
    createdAt: new Date(now - 1000 * 60 * 30).toISOString(),
  },
];

export const challenges: Challenge[] = [];

export let socialProfile: SocialProfile | null = null;

export function setSocialProfile(profile: SocialProfile): void {
  socialProfile = profile;
}
