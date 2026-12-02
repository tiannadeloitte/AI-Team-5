'use client';

import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { getConditions, type FeedPost, type Incident } from '@/lib/api';

// Demo city centre (London) — used as a fallback only for posts whose location
// didn't geocode (free public API can be flaky). Posts with real lat/lon from the
// backend use those directly, so pins are genuinely placed, not just illustrative.
const CENTER: [number, number] = [51.5074, -0.1278];

function hashOffset(label: string): [number, number] {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash << 5) - hash + label.charCodeAt(i);
    hash |= 0;
  }
  const latOffset = ((hash % 1000) / 1000) * 0.03 - 0.015;
  const lngOffset = (((hash >> 8) % 1000) / 1000) * 0.03 - 0.015;
  return [latOffset, lngOffset];
}

function coordsFor(post: FeedPost): [number, number] {
  if (post.lat !== undefined && post.lon !== undefined) {
    return [post.lat, post.lon];
  }
  const [latOffset, lngOffset] = hashOffset(post.location.trim().toLowerCase());
  return [CENTER[0] + latOffset, CENTER[1] + lngOffset];
}

const CATEGORY_ICON: Record<FeedPost['category'], string> = {
  safety: '⚠️',
  event: '🎶',
  gathering: '👋',
};

function pinIcon(category: FeedPost['category']) {
  return L.divIcon({
    html: `<div style="font-size:20px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))">${CATEGORY_ICON[category]}</div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function incidentIcon() {
  return L.divIcon({
    html: `<div style="font-size:16px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))">🚨</div>`,
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

export default function FeedMap({ posts }: { posts: FeedPost[] }) {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    getConditions()
      .then((c) => setIncidents(c.incidents ?? []))
      .catch(() => setIncidents([]));
  }, []);

  return (
    <div className="h-48 w-full rounded-2xl overflow-hidden border border-border-soft brand-glow-ring">
      <MapContainer center={CENTER} zoom={13} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {posts.map((p) => (
          <Marker key={p.id} position={coordsFor(p)} icon={pinIcon(p.category)}>
            <Popup>
              <strong>{p.location}</strong>
              <br />
              {p.text}
            </Popup>
          </Marker>
        ))}
        {incidents.map((inc, i) => (
          <Marker key={i} position={[inc.lat, inc.lon]} icon={incidentIcon()}>
            <Popup>
              <strong>Police-reported: {inc.category}</strong>
              {inc.street && (
                <>
                  <br />
                  {inc.street}
                </>
              )}
              <br />
              <em>Source: data.police.uk</em>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
