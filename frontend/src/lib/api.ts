const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function sendChatMessage(message: string, history: ChatMessage[]): Promise<string> {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  });
  if (!res.ok) throw new Error('Chat request failed');
  const data = await res.json();
  return data.reply as string;
}

export interface FeedPost {
  id: string;
  text: string;
  category: 'safety' | 'event' | 'gathering';
  location: string;
  createdAt: string;
  lat?: number;
  lon?: number;
}

export async function getFeed(): Promise<FeedPost[]> {
  const res = await fetch(`${API_URL}/api/feed`);
  if (!res.ok) throw new Error('Failed to load feed');
  const data = await res.json();
  return data.posts as FeedPost[];
}

export async function postToFeed(post: {
  text: string;
  category: FeedPost['category'];
  location: string;
}): Promise<FeedPost> {
  const res = await fetch(`${API_URL}/api/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(post),
  });
  if (!res.ok) throw new Error('Failed to post to feed');
  const data = await res.json();
  return data.post as FeedPost;
}

export interface Challenge {
  id: string;
  text: string;
  status: 'pending' | 'complete';
}

export async function getChallenges(): Promise<Challenge[]> {
  const res = await fetch(`${API_URL}/api/challenges`);
  if (!res.ok) throw new Error('Failed to load challenges');
  const data = await res.json();
  return data.challenges as Challenge[];
}

export async function completeChallenge(
  id: string
): Promise<{ challenge: Challenge; reward: { badge: string; message: string } }> {
  const res = await fetch(`${API_URL}/api/challenges/${id}/complete`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to complete challenge');
  return res.json();
}

export interface Place {
  name: string;
  category: string;
  lat: number;
  lon: number;
  address?: string;
}

export interface RecommendationResult {
  recommendation: string;
  places: Place[];
  personalized: boolean;
}

export async function getRecommendation(interests: string, location: string): Promise<RecommendationResult> {
  const res = await fetch(`${API_URL}/api/recommendation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interests, location }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || 'Failed to load recommendation');
  }
  return res.json();
}

export interface UserProfile {
  interests?: string;
  location?: string;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const res = await fetch(`${API_URL}/api/recommendation/profile`);
  if (!res.ok) throw new Error('Failed to load profile');
  const data = await res.json();
  return data.profile as UserProfile | null;
}

export async function setUserProfile(profile: UserProfile): Promise<UserProfile | null> {
  const res = await fetch(`${API_URL}/api/recommendation/profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });
  if (!res.ok) throw new Error('Failed to save profile');
  const data = await res.json();
  return data.profile as UserProfile | null;
}

export interface Weather {
  tempC: number;
  label: string;
  emoji: string;
}

export interface TubeLine {
  name: string;
  status: string;
}

export interface Incident {
  category: string;
  street?: string;
  lat: number;
  lon: number;
}

export interface Conditions {
  weather: Weather | null;
  tube: TubeLine[] | null;
  incidents: Incident[] | null;
}

export async function getConditions(): Promise<Conditions> {
  const res = await fetch(`${API_URL}/api/conditions`);
  if (!res.ok) throw new Error('Failed to load conditions');
  return res.json();
}
