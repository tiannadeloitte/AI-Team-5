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

export interface SocialProfile {
  name?: string;
  email?: string;
  mediaSummary?: string;
  connectedAt?: string;
}

export async function getSocialProfile(): Promise<SocialProfile | null> {
  const res = await fetch(`${API_URL}/api/social/profile`);
  if (!res.ok) throw new Error('Failed to load profile');
  const data = await res.json();
  return data.profile as SocialProfile | null;
}

export async function getRecommendation(): Promise<{ recommendation: string; personalized: boolean }> {
  const res = await fetch(`${API_URL}/api/social/recommendation`);
  if (!res.ok) throw new Error('Failed to load recommendation');
  return res.json();
}

export function connectSocialUrl(): string {
  return `${API_URL}/api/social/connect`;
}
