// Simple in-memory data store for the hackathon demo.
// Intentionally not a database — single-process, single-demo-user scope is fine for today.
// Swap for a real datastore only if time allows; not required by the PRD.

export interface FeedPost {
  id: string;
  text: string;
  category: 'safety' | 'event' | 'gathering';
  location: string;
  createdAt: string;
  lat?: number;
  lon?: number;
}

export interface Challenge {
  id: string;
  text: string;
  status: 'pending' | 'complete';
}

export interface UserProfile {
  interests?: string;
  location?: string;
}

const now = Date.now();

// Real London coordinates for the seeded posts, so the feed map shows genuine pins
// from the start rather than waiting on the first live post.
export const feedPosts: FeedPost[] = [
  {
    id: '1',
    text: '⚠️ Pickpocketing reported near the main train station after dark — stay alert and keep bags zipped.',
    category: 'safety',
    location: 'Liverpool Street Station',
    createdAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
    lat: 51.5178,
    lon: -0.0823,
  },
  {
    id: '2',
    text: '🎶 Free live jazz at Southbank Centre tonight from 7pm — great spot to meet other travellers.',
    category: 'event',
    location: 'Southbank Centre',
    createdAt: new Date(now - 1000 * 60 * 60).toISOString(),
    lat: 51.5063,
    lon: -0.1157,
  },
  {
    id: '3',
    text: '👋 Solo traveller coffee meetup tomorrow 10am at a café in Covent Garden — all welcome, especially first-timers!',
    category: 'gathering',
    location: 'Covent Garden',
    createdAt: new Date(now - 1000 * 60 * 30).toISOString(),
    lat: 51.5117,
    lon: -0.124,
  },
];

export const challenges: Challenge[] = [];

export let userProfile: UserProfile | null = null;

export function setUserProfile(profile: UserProfile): void {
  userProfile = profile;
}
