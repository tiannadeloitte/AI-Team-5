'use client';

import { useEffect, useState } from 'react';
import { getFeed, postToFeed, type FeedPost } from '@/lib/api';

const CATEGORY_STYLE: Record<FeedPost['category'], string> = {
  safety: 'bg-red-100 text-red-700',
  event: 'bg-purple-100 text-purple-700',
  gathering: 'bg-green-100 text-green-700',
};

export default function Feed() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [text, setText] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<FeedPost['category']>('event');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setPosts(await getFeed());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePost() {
    if (!text.trim() || !location.trim()) return;
    const post = await postToFeed({ text: text.trim(), location: location.trim(), category });
    setPosts((prev) => [post, ...prev]);
    setText('');
    setLocation('');
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="border rounded-lg p-3 bg-white space-y-2">
        <div className="flex gap-2">
          <select
            className="border rounded px-2 py-1 text-sm"
            value={category}
            onChange={(e) => setCategory(e.target.value as FeedPost['category'])}
          >
            <option value="safety">Safety</option>
            <option value="event">Event</option>
            <option value="gathering">Gathering</option>
          </select>
          <input
            className="border rounded px-2 py-1 text-sm flex-1"
            placeholder="Location (e.g. Old Town)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <textarea
          className="border rounded w-full px-2 py-1 text-sm"
          placeholder="What's happening around you right now?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
        />
        <button
          onClick={handlePost}
          className="rounded-full bg-blue-600 text-white px-4 py-1.5 text-sm font-medium"
        >
          Post to feed
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading feed…</p>
      ) : (
        <div className="space-y-2">
          {posts.map((p) => (
            <div key={p.id} className="border rounded-lg p-3 bg-white">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_STYLE[p.category]}`}>
                  {p.category}
                </span>
                <span className="text-xs text-zinc-400">{p.location}</span>
              </div>
              <p className="text-sm text-zinc-800">{p.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
