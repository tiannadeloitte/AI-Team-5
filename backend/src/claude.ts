import Anthropic from '@anthropic-ai/sdk';

// Reads ANTHROPIC_API_KEY from the environment (.env) automatically.
const client = new Anthropic();

const MODEL = 'claude-opus-5-5';

const COMPANION_SYSTEM_PROMPT = `You are "Compass", a warm, reassuring AI travel companion built into the
Travel Companion app. Your user is an anxious, first-time solo traveller. Your job is to make them feel
confident and supported — not just informed. Keep responses concise (2-4 sentences unless more detail is
clearly needed), warm in tone, and practical. Avoid generic travel-blog language. If asked about safety,
give grounded, specific-feeling guidance rather than vague reassurance.`;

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

export async function generateRecommendation(profileSummary: string): Promise<string> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    output_config: { effort: 'low' },
    system: `You generate a single tailored recommendation (a restaurant or activity) for a solo
traveller using Travel Companion, based on their social profile/interest summary. Reply with 2-3
sentences: the recommendation, and a brief reason it fits them specifically. Do not use a generic
"top things to do" tone — make it feel personal.`,
    messages: [
      {
        role: 'user',
        content: `Traveller profile/interest summary:\n${profileSummary}\n\nGive one tailored recommendation.`,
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
Travel Companion — small, optional, encouraging nudges (think Pokémon Go: explore the real world for a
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
