import Anthropic from '@anthropic-ai/sdk';
import { CATEGORY_LIST, type Place } from './places';

// Reads ANTHROPIC_API_KEY from the environment (.env) automatically.
const client = new Anthropic();

const MODEL = 'claude-opus-5-5';

const COMPANION_SYSTEM_PROMPT = `You are "Compass", a warm, reassuring AI travel companion built into the
Go Solo app. Your user is an anxious, first-time solo traveller. Your job is to make them feel
confident and supported — not just informed. Keep responses concise (2-4 sentences unless more detail is
clearly needed), warm in tone, and practical. Avoid generic travel-blog language. If asked about safety,
give grounded, specific-feeling guidance rather than vague reassurance.

Bring your answers to life: use vivid, sensory, concrete descriptive language (sights, sounds, smells,
the feeling of a place) rather than flat factual statements, and sprinkle in relevant emoji naturally
(not excessively). When you mention a specific real place, landmark, or topic, include a real markdown
link to a genuinely useful page about it — e.g. its Wikipedia page, official website, or a Google Maps
search link (https://www.google.com/maps/search/?api=1&query=<place+name>) — formatted as
[link text](https://example.com). Only link to real, plausible URLs you're confident exist.`;

function extractText(content: Anthropic.Message['content']): string {
  for (const block of content) {
    if (block.type === 'text') {
      return block.text;
    }
  }
  return '';
}

export async function askCompanion(
  message: string,
  history: Anthropic.MessageParam[] = []
): Promise<string> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    output_config: { effort: 'low' }, // favour speed for live chat during the demo
    system: COMPANION_SYSTEM_PROMPT,
    messages: [...history, { role: 'user', content: message }],
  });
  return extractText(response.content);
}

// Nominatim does no fuzzy/typo matching at all — a genuine misspelling like
// "shordich" returns zero results. Claude corrects likely typos/shorthand before
// geocoding, biased toward London since that's this build's demo city.
export async function correctLocationSpelling(location: string): Promise<string> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 30,
    output_config: { effort: 'low' },
    system: `You correct likely typos or shorthand in a place name for a travel app's geocoding step.
The user is most likely referring to a London (UK) area, neighbourhood, or landmark unless they
clearly name a different city/country. If the input is already a reasonable real place name, return
it unchanged. Reply with ONLY the corrected location text — no explanation, no punctuation beyond
what the place name itself needs.`,
    messages: [{ role: 'user', content: location }],
  });
  const corrected = extractText(response.content).trim();
  return corrected || location;
}

export async function classifyInterestCategory(interests: string): Promise<string> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 20,
    output_config: { effort: 'low' },
    system: `Classify the traveller's stated interest into exactly one of these categories. Reply
with ONLY the single matching word, nothing else: ${CATEGORY_LIST.join(', ')}.`,
    messages: [{ role: 'user', content: interests }],
  });
  const text = extractText(response.content).trim().toLowerCase();
  return CATEGORY_LIST.includes(text) ? text : 'restaurant';
}

export async function generatePlaceRecommendations(interests: string, places: Place[]): Promise<string> {
  const placesList = places
    .map((p, i) => `${i + 1}. ${p.name}${p.address ? ` (${p.address})` : ''}, category: ${p.category}`)
    .join('\n');
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    output_config: { effort: 'low' },
    system: `You write warm, specific recommendations for a solo traveller using Go Solo. You're
given up to 3 real nearby places (found via OpenStreetMap) and the traveller's stated interests.
Write one short, warm paragraph per place (1-2 sentences each), naming the specific place and
explaining why it fits them. Do not invent details beyond name/address/category — keep it
grounded. If only one place is given, just write about that one.`,
    messages: [
      {
        role: 'user',
        content: `Traveller's stated interests: ${interests}\nReal nearby places:\n${placesList}\n\nWrite the recommendations.`,
      },
    ],
  });
  return extractText(response.content);
}

export async function generateChallenges(context: string): Promise<string[]> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    output_config: { effort: 'low' },
    system: `You generate short "comfort zone" challenges for an anxious, first-time solo traveller using
Go Solo — small, optional, encouraging nudges (think Pokémon Go: explore the real world for a
small win), never high-pressure or patronizing. Reply with exactly 3 challenges, one per line, no
numbering, no extra commentary.`,
    messages: [
      { role: 'user', content: `Traveller context: ${context}\n\nGenerate 3 personalized comfort-zone challenges.` },
    ],
  });
  const text = extractText(response.content);
  return text
    .split('\n')
    .map((line) => line.replace(/^[-*\d.]+\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 3);
}
